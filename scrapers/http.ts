// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The single outbound HTTP path for the scrapers.
 *
 * Every request this repo aims at a health system goes through `scraperFetch`,
 * because four things have to be true of all of them and none of the four
 * survives being reimplemented at a call site:
 *
 *  - **The browser header block.** MyChart and the eUnity image servers behind
 *    it answer a request that looks like Chrome; a bare `fetch` gets a login
 *    wall or a 403.
 *  - **The cookie jar.** Session, load-balancer and bot-check cookies are set
 *    mid-redirect-chain and expected back on the very next hop, so injecting
 *    `Cookie` and harvesting `Set-Cookie` can't be optional.
 *  - **The per-host permit.** A full 30-category scrape otherwise arrives at
 *    one hospital as ~60 simultaneous requests, which is how an instance ends
 *    up in `blockedInstances.ts`.
 *  - **The deadline.** A host that accepts the connection and never answers
 *    hangs the scrape forever, holding a permit the whole time.
 *  - **Saying which way it failed.** A rejected certificate, a host that does
 *    not resolve and a host that never answers are three different things to
 *    tell someone, and the platform reports all three as `TypeError: fetch
 *    failed`. This is the one place that can still see the cause, so it is the
 *    one place that can name it ({@link transportFailure}).
 *
 * A second raw-fetch path is exactly how the cap silently stops applying — it
 * keeps working, so nobody notices it isn't limited. So there isn't one. If you
 * need "just a quick request", call this.
 */

import * as tls from 'tls';
import type { CookieJar } from 'tough-cookie';
import { MISSING_INTERMEDIATES } from './missingIntermediates';
import { cookieHeaderFor, storeSetCookies } from './cookies';
import { withHostLimit } from '../shared/hostConcurrency';
import { CodedError } from '../shared/detailedError';
import { myChartErrorCode } from '../shared/errorCodes';

/**
 * Pretend to be Google Chrome on macOS. Sent on every request; a call site that
 * needs a different value for one of these passes it in `init.headers`, which
 * wins.
 */
export const BROWSER_HEADERS: Readonly<Record<string, string>> = {
  'Cache-Control': 'max-age=0',
  // Every version here has to match the one in User-Agent below. A request
  // claiming Chrome 131 in one header and 126 in another is a fingerprint no
  // real browser produces, and CLAUDE.md names request-shape mismatch as the
  // first thing to suspect behind an unexplained 403.
  'Sec-Ch-Ua': '"Not/A)Brand";v="24", "Chromium";v="131", "Google Chrome";v="131"',
  'Sec-Ch-Ua-Mobile': '?0',
  'Sec-Ch-Ua-Platform': 'macOS',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'same-origin',
  'Sec-Fetch-User': '?1',
  'Upgrade-Insecure-Requests': '1',
  'Dnt': '1',
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

/**
 * The network call itself — everything below the headers, the jar and the
 * permit.
 */
export type Transport = (url: string, init: RequestInit) => Promise<Response>;

// expo/fetch when running inside an Expo app — its Swift-side
// URLSessionDelegate honors redirect:"manual". Under Node/Bun the require
// throws (the module isn't resolvable outside the app) and this stays
// undefined, which doubles as a runtime signal for where we're running.
const expoFetch: Transport | undefined = (() => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const m = require('expo/fetch') as { fetch?: Transport };
    return m?.fetch;
  } catch {
    return undefined;
  }
})();

/**
 * Whether the platform keeps its own cookie store.
 *
 * On React Native that's iOS's `HTTPCookieStorage`, wired into the fetch the
 * runtime provides — so a tough-cookie jar there would be a second, empty
 * store shadowing the real one. Everywhere else nothing manages cookies for
 * us and the jar is the only thing keeping a session alive.
 *
 * Two signals, because getting this wrong on device is a silently broken
 * session rather than a crash: React Native's own `navigator` marker, and the
 * fact that `expo/fetch` resolved at all. Both hold in the app, neither holds
 * under Node or Bun.
 */
export const PLATFORM_OWNS_COOKIES: boolean =
  expoFetch !== undefined ||
  (typeof navigator !== 'undefined' &&
    (navigator as { product?: string }).product === 'ReactNative');

/**
 * Installed by tests to route every scraper request at a scripted server. See
 * {@link setTestTransport} — production code never sets this.
 */
let testTransport: Transport | null = null;

/**
 * Send every subsequent scraper request to `fn`. Tests only; pass null to
 * restore the real network.
 *
 * This exists so `myChartUserPassLogin` and friends don't have to carry a
 * "pass me a fetch" parameter that only tests ever fill in. Set it in
 * `beforeEach` and clear it in `afterEach` — it is process-wide.
 */
export function setTestTransport(fn: Transport | null): void {
  testTransport = fn;
}

/**
 * Pick the network call for this request. Three cases, in order:
 *
 *  1. **Tests** — a scripted transport, either process-wide
 *     ({@link setTestTransport}) or per-session (`MyChartRequest.transport`).
 *  2. **We own the cookies** — a jar was handed over, so we're driving the
 *     redirect chain and the cookies ourselves. Prefer `expo/fetch` when it's
 *     there, because it honors `redirect: 'manual'` where React Native's own
 *     fetch quietly follows redirects and hides the hops from us.
 *  3. **The platform owns the cookies** — use the runtime's own fetch, the one
 *     its cookie store is actually attached to. Substituting a different
 *     networking stack here would send every request out with no session.
 *
 * `globalThis.fetch` is read per call rather than captured at import, so a test
 * that swaps the global still intercepts.
 */
function resolveTransport(override: Transport | undefined, cookieJar: CookieJar | null | undefined): Transport {
  if (testTransport) return testTransport;
  if (override) return override;
  if (cookieJar && expoFetch) return expoFetch;
  return (url, init) => globalThis.fetch(url, withMissingIntermediates(init));
}

const IS_BUN = typeof process !== 'undefined' && typeof process.versions?.bun === 'string';
let bunCa: string[] | null = null;
let nodeCaInstalled = false;

/**
 * Let Node and Bun verify the MyChart servers that leave an intermediate out of
 * their chain ({@link MISSING_INTERMEDIATES}). Verification stays on: the
 * intermediates are added beside the platform's roots, not in place of them.
 *
 * The two runtimes take them differently, and each ignores the other's way:
 * Bun's fetch reads `tls.ca` per request, Node's reads only the process-wide
 * default, which only a Node with `tls.setDefaultCACertificates` can replace —
 * on an older one these hosts keep failing as before. Done on first use
 * rather than at import, since the npm package declares no side effects. In
 * Expo `tls` is an empty shim, so this does nothing there.
 */
function withMissingIntermediates(init: RequestInit): RequestInit {
  if (IS_BUN) {
    if (!bunCa) {
      const defaults = typeof tls.getCACertificates === 'function' ? tls.getCACertificates('default') : tls.rootCertificates;
      bunCa = [...defaults, ...MISSING_INTERMEDIATES];
    }
    return { ...init, tls: { ca: bunCa } } as RequestInit;
  }
  if (!nodeCaInstalled && typeof tls.setDefaultCACertificates === 'function') {
    nodeCaInstalled = true;
    tls.setDefaultCACertificates([...tls.getCACertificates('default'), ...MISSING_INTERMEDIATES]);
  }
  return init;
}

/**
 * The transport a request gets when nothing overrides it and no jar is in
 * play. Exported for tests and diagnostics.
 */
export const platformFetch: Transport = (url, init) => resolveTransport(undefined, null)(url, init);

/**
 * `RequestInit` with headers narrowed to a plain object.
 *
 * `Omit` rather than an intersection with `RequestInit`, and that is
 * load-bearing: intersecting leaves `headers` as `HeadersInit &
 * Record<string, string>`, whose `string[][]` branch survives. A caller
 * passing the tuple form (`[['X-Foo', '1']]`) or a `Headers` instance would
 * type-check, and `{ ...init.headers }` below would spread it by index —
 * producing a header literally named `0`, or nothing at all, instead of the
 * headers asked for. Every outbound request in the product goes through here,
 * so that failure would be silent and total. Narrowing the type makes the
 * merge below the only thing this function has to support.
 */
export type ScraperFetchInit = Omit<RequestInit, 'headers'> & {
  headers?: Record<string, string>;
};

export type ScraperFetchOptions = {
  /**
   * Jar to read `Cookie` from and write `Set-Cookie` back into. Pass null when
   * {@link PLATFORM_OWNS_COOKIES}, where a second jar would only shadow the
   * store the OS is already keeping.
   */
  cookieJar?: CookieJar | null;

  /** Override the network call for this session. See {@link resolveTransport}. */
  transport?: Transport | undefined;
};

/** How long a single network call gets. Named so the deadline and the message that reports it cannot drift apart. */
const DEADLINE_MS = 120_000;

/**
 * TLS codes, as Node and Bun spell them: a rejected chain, a certificate for
 * another host, an expired one, no shared protocol version.
 */
const TLS_CODE_RE = /^(ERR_TLS|ERR_SSL|EPROTO$|CERT_|UNABLE_TO_|DEPTH_ZERO_|SELF_SIGNED_|HOSTNAME_MISMATCH)/;

/** The first `code` on the error or anything it was caused by — `fetch failed` keeps the real one a level down. */
function platformCode(error: unknown): string | null {
  let at: unknown = error;
  for (let depth = 0; at !== null && at !== undefined && depth < 5; depth++) {
    const code = (at as { code?: unknown }).code;
    if (typeof code === 'string' && code !== '') return code;
    at = (at as { cause?: unknown }).cause;
  }
  return null;
}

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return 'the host';
  }
}

/**
 * Why a request never got an answer, as a stable code.
 *
 * `TypeError: fetch failed` is what every one of these looks like to a caller,
 * so each used to arrive as the same unactionable `Error` — and a two-minute
 * deadline firing was indistinguishable from any other abort. The platform's
 * own code (`ENOTFOUND`, `ERR_TLS_CERT_ALTNAME_INVALID`) is kept in the
 * message because it is the most useful thing in a log line, and the original
 * error stays on `cause` so error reporting still walks the real stack.
 *
 * The host, never the path: a download URL carries a one-time key for the file.
 * Exported for the tests that pin each branch.
 */
export function transportFailure(url: string, error: unknown, timedOut: boolean): CodedError {
  const host = hostOf(url);
  const code = platformCode(error);
  // The platform's own words are kept: they are what reached error reporting
  // before this wrapper existed, and `fetch failed` alone says nothing.
  const said = error instanceof Error && error.message ? error.message : String(error);
  const detail = code ? `${said} (${code})` : said;
  const failure = timedOut
    ? new CodedError('MYCHART_TIMEOUT', `${host} took the connection but did not answer within ${DEADLINE_MS / 1000} seconds.`)
    : code && TLS_CODE_RE.test(code)
      ? new CodedError('MYCHART_TLS', `The TLS certificate ${host} served was rejected: ${detail}`)
      : new CodedError('MYCHART_NETWORK', `${host} could not be reached: ${detail}`);
  failure.cause = error;
  return failure;
}

/**
 * Make one outbound scraper request.
 *
 * Does not follow redirects — callers that need to (`MyChartRequest.makeRequest`,
 * the eUnity SAML chain) pass `redirect: 'manual'` and come back round for a
 * fresh permit on each hop. That is deliberate: only the individual network
 * call sits inside the permit, because holding one across a whole redirect
 * chain would let a single chain hold several at once and deadlock against its
 * own callers.
 */
export async function scraperFetch(
  url: string,
  init: ScraperFetchInit = {},
  options: ScraperFetchOptions = {},
): Promise<Response> {
  const { cookieJar } = options;
  const transport = resolveTransport(options.transport, cookieJar);

  const headers: Record<string, string> = { ...BROWSER_HEADERS, ...init.headers };

  // MyChart's APIs speak JSON, so a POST body that didn't declare a type is a
  // JSON one. Call sites that send anything else (form-encoded logins, AMF)
  // set Content-Type themselves and that wins.
  if (init.method === 'POST' && init.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (cookieJar) {
    const cookie = await cookieHeaderFor(cookieJar, url);
    if (cookie) headers['Cookie'] = cookie;
  }

  // Two minutes, then give up. A host that accepts the connection and never
  // answers would otherwise hang the scrape forever while holding one of that
  // host's ten permits, so a few of them starve every other category on it.
  // `AbortSignal.timeout` would be the one-liner, but React Native's polyfill
  // (`abort-controller`) doesn't have that static — AbortController it does
  // have. One deadline per network call, so a redirect chain gets a fresh one
  // per hop, the same shape as the permit.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), DEADLINE_MS);

  let response: Response;
  try {
    response = await withHostLimit(url, () =>
      transport(url, { ...init, headers, signal: abort.signal }),
    );
  } catch (error) {
    // Our own signal is the only one on the request, so `aborted` means the
    // deadline fired rather than a caller changing its mind.
    if (abort.signal.aborted) throw transportFailure(url, error, true);
    // An error that already says what it is passes through untouched. The
    // transport can be a caller's own (`MyChartRequest.transport`), and a
    // `SessionExpiredError` relabelled as a network failure is exactly how an
    // expired session turns back into an empty chart.
    if (myChartErrorCode(error)) throw error;
    throw transportFailure(url, error, false);
  } finally {
    clearTimeout(timer);
  }

  if (cookieJar) {
    await storeSetCookies(cookieJar, url, response);
  }

  return response;
}
