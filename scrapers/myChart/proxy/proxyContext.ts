// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../core/myChartRequest';
import { makeAuthenticatedRequest, SessionExpiredError, type AuthenticatedRequestOptions } from '../core/makeAuthenticatedRequest';
import { describeResponseFailure } from '../core/rawResponse';
import { getMyChartProfile } from '../chart/profile/profile';
import { logger } from '../../../shared/logger';
import { bool, list, rec, text } from '../processors/read';
import type { ProxySwitch } from './mychart.types';
import { parseHomeProxyEntries } from './homeProxyHtml';
import { CodedError, DetailedError } from '../../../shared/detailedError';
import { myChartErrorCode } from '../../../shared/errorCodes';

export type ProxyTarget = {
  /**
   * Epic's identifier for the patient record: a long opaque `WP-…` string,
   * different on every organization and meaningless outside the session that
   * produced it. Never parse or construct one.
   *
   * The account holder's own record carries a real id like any other — it is
   * **not** blank. Identify it with `isSelf`, never by inspecting the id.
   * (Confirmed on UCSF, Renown and Carson Tahoe; see PR #206.)
   */
  id: string;
  displayName: string;
  isSelf: boolean;
  isSelected: boolean;
  /**
   * Whether `isSelected` actually came from the portal, or is just a default.
   * The `EpicPx.ReactContext.personalizations.proxySubjects` script block does
   * not carry a selection flag, so targets recovered from it report
   * `selectionKnown: false` and `isSelected: false`. Consumers must not read
   * `isSelected === false` as "this record is not active" unless
   * `selectionKnown` is true.
   */
  selectionKnown: boolean;
  linkUrl: string;
  source: 'proxy-switch-json' | 'home-html';
};

/**
 * How to name the record you want. Exactly one of these is needed.
 *
 * Prefer `self: true` over an id when returning to the account holder — proxy
 * ids are opaque and organization-specific, and the portal's own `IsSelf` flag
 * is the only portable way to name that record.
 */
export type ProxyTargetSelector = {
  /** The account holder's own record, whatever its id happens to be. */
  self?: boolean;
  /** An opaque id from `discoverProxyTargets`. */
  id?: string;
  /** Display name; rejected if more than one record shares it. */
  displayName?: string;
};

/** Max redirects to follow before giving up on a proxy-switch chain. */
const MAX_SWITCH_REDIRECTS = 5;

/**
 * Display names some instances use for the account holder's own entry instead
 * of the person's actual name. These can't be compared against the scraped
 * profile name, so identity verification treats them as "no opinion".
 */
const GENERIC_SELF_LABELS = new Set(['me', 'myself', 'you', 'self', 'my record', 'my chart']);

/** Name suffixes that carry no identity signal. */
const NAME_SUFFIXES = new Set(['jr', 'sr', 'ii', 'iii', 'iv', 'v', 'md', 'do', 'phd']);

function isDebugEnabled(): boolean {
  return process.env.MYCHART_DEBUG_PROXY_CONTEXT === '1';
}

function debugLog(message: string, details?: unknown): void {
  if (!isDebugEnabled()) return;
  if (details === undefined) {
    logger.debug(`[proxy-context] ${message}`);
    return;
  }
  logger.debug(`[proxy-context] ${message}`, details);
}

function summarizeTargets(targets: ProxyTarget[]): string {
  return targets
    .map((target) => `${target.displayName}${target.isSelected ? '*' : ''}${target.isSelf ? ' (self)' : ''}`)
    .join(', ');
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * The deployment prefix, ready to concatenate. Root-mounted instances have no
 * prefix at all (`firstPathPart` is null), so they get the empty string rather
 * than a literal `/null`.
 */
function mountPath(mychartRequest: MyChartRequest): string {
  return mychartRequest.firstPathPart ? `/${mychartRequest.firstPathPart}` : '';
}

function absoluteUrl(mychartRequest: MyChartRequest, value: string): string {
  if (value.startsWith('http://') || value.startsWith('https://')) return value;
  return new URL(value, `${mychartRequest.protocol}://${mychartRequest.hostname}`).href;
}

function normalizeLinkUrl(mychartRequest: MyChartRequest, value: string, id: string, isSelf: boolean): string {
  if (value && value !== '#') {
    if (value.startsWith('http://') || value.startsWith('https://')) return value;
    return value.startsWith('/') ? value : `${mountPath(mychartRequest)}/${value}`;
  }
  if (isSelf) {
    return `${mountPath(mychartRequest)}/inside.asp?mode=self`;
  }
  return `${mountPath(mychartRequest)}/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${encodeURIComponent(id)}`;
}

function dedupeTargets(targets: ProxyTarget[]): ProxyTarget[] {
  const seen = new Set<string>();
  const deduped: ProxyTarget[] = [];

  for (const target of targets) {
    const key = `${target.id}::${target.displayName}::${target.isSelf}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(target);
  }

  return deduped;
}

function parseProxyTargetsFromJson(mychartRequest: MyChartRequest, json: ProxySwitch): ProxyTarget[] {
  return dedupeTargets(
    list(json.ProxySubjectList)
      .map((value) => {
        const entry = rec(value);
        const id = text(entry.Id);
        const isSelf = bool(entry.IsSelf);
        return {
          id,
          displayName: text(entry.DisplayName),
          isSelf,
          isSelected: bool(entry.IsSelected),
          selectionKnown: true,
          linkUrl: normalizeLinkUrl(mychartRequest, text(entry.LinkUrl), id, isSelf),
          source: 'proxy-switch-json' as const,
        };
      })
      .filter((entry) => entry.displayName)
  );
}

function parseProxyTargetsFromHomeHtml(mychartRequest: MyChartRequest, html: string): ProxyTarget[] {
  return dedupeTargets(
    parseHomeProxyEntries(html).map((entry) => ({
      id: entry.id,
      displayName: entry.displayName,
      isSelf: entry.isSelf,
      isSelected: entry.isSelected,
      selectionKnown: entry.selectionKnown,
      linkUrl: normalizeLinkUrl(mychartRequest, entry.href, entry.id, entry.isSelf),
      source: 'home-html' as const,
    }))
  );
}

async function followProxySwitchChain(mychartRequest: MyChartRequest, startPathOrUrl: string): Promise<void> {
  let currentUrl = absoluteUrl(mychartRequest, startPathOrUrl);
  let resp = await mychartRequest.makeRequest({ url: currentUrl, followRedirects: false });
  debugLog(`switch url=${currentUrl} status=${resp.status}`);

  let hops = 0;
  while ([301, 302].includes(resp.status)) {
    if (hops >= MAX_SWITCH_REDIRECTS) {
      // Bailing out quietly here used to leave the caller to fail later with
      // the confusing "could not be confirmed" error. Say what went wrong.
      throw new Error(
        `Proxy switch redirect chain exceeded ${MAX_SWITCH_REDIRECTS} hops (last url ${currentUrl}).`
      );
    }
    const location = resp.headers.get('Location');
    debugLog('redirect location=', location || null);
    if (!location) break;
    currentUrl = new URL(location, currentUrl).href;
    resp = await mychartRequest.makeRequest({ url: currentUrl, followRedirects: false });
    hops += 1;
    debugLog(`redirect follow url=${currentUrl} status=${resp.status}`);
  }

  const finalHome = await mychartRequest.makeRequest({ path: '/Home', followRedirects: false });
  debugLog(`final home url=${finalHome.url} status=${finalHome.status}`);
}

function resolveTarget(targets: ProxyTarget[], target: ProxyTargetSelector): ProxyTarget {
  // Returning to the account holder is the most common thing a caller does
  // after switching away, and it must not depend on knowing an opaque
  // organization-specific id. `isSelf` is the portal's own marker for it.
  //
  // `id: ''` is accepted as a spelling of the same request: no observed
  // instance issues a blank id, so it cannot collide with a real record, and on
  // any instance that did use blank-for-self it resolves to the same entry.
  if (target.self === true || target.id === '') {
    const matches = targets.filter((entry) => entry.isSelf);
    if (matches.length !== 1) {
      throw new Error(
        `Could not resolve the account holder's own record: ${matches.length} of ${targets.length} ` +
        `discovered records are flagged as self.`
      );
    }
    return matches[0]!;
  }

  if (target.id !== undefined) {
    const matches = targets.filter((entry) => entry.id === target.id);
    if (matches.length !== 1) {
      throw new Error(`Could not resolve proxy target by id '${target.id}'.`);
    }
    return matches[0]!;
  }

  if (target.displayName) {
    const wanted = normalize(target.displayName);
    const matches = targets.filter((entry) => normalize(entry.displayName) === wanted);
    if (matches.length === 0) {
      throw new DetailedError(
        'No patient record has that displayName.',
        `Could not resolve proxy target by displayName '${target.displayName}'.`,
      );
    }
    if (matches.length > 1) {
      throw new DetailedError(
        'More than one patient record has that displayName. Use its id instead.',
        `Ambiguous proxy target displayName '${target.displayName}'.`,
      );
    }
    return matches[0]!;
  }

  throw new Error('Proxy target must include self, id or displayName.');
}

function nameTokens(value: string): string[] {
  return value
    // Linked-account (Happy Together) labels carry the org in parentheses, e.g.
    // "Bart (Springfield General)"; the org is not part of the name.
    .replace(/\([^)]*\)/g, ' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 1 && !NAME_SUFFIXES.has(token));
}

/** "Bart" vs "Bartholomew": a short form of the same given name. */
function isShortFormOf(a: string, b: string): boolean {
  const [shorter, longer] = a.length <= b.length ? [a, b] : [b, a];
  return shorter.length >= 3 && longer.startsWith(shorter);
}

/**
 * Compare the profile name scraped after a switch against the display name of
 * the record we asked for.
 *
 * Deliberately three-valued. MyChart's proxy list and its profile page do not
 * agree on how a name is written — the list says "Bart Simpson" where the
 * profile says "Bartholomew JoJo Simpson" — so a two-valued match/mismatch
 * would reject perfectly good switches. `unknown` is the honest answer whenever
 * the two names share a surname but not a recognizable given name: that is
 * either a nickname or a sibling, and this function cannot tell which. The
 * caller disambiguates by checking the profile against the *other* known
 * records (see `switchProxyTarget`).
 *
 * `mismatch` is reserved for names with nothing in common, which is what
 * landing on an unrelated patient actually looks like.
 */
export function compareProfileNames(expected: string, actual: string): 'match' | 'mismatch' | 'unknown' {
  if (!expected || !actual) return 'unknown';
  if (GENERIC_SELF_LABELS.has(normalize(expected)) || GENERIC_SELF_LABELS.has(normalize(actual))) {
    return 'unknown';
  }

  const a = nameTokens(expected);
  const b = nameTokens(actual);
  if (a.length === 0 || b.length === 0) return 'unknown';

  const setA = new Set(a);
  const setB = new Set(b);
  // Dropped middle names: "Homer Simpson" vs "Homer Jay Simpson".
  if (a.every((token) => setB.has(token)) || b.every((token) => setA.has(token))) return 'match';

  const surnameShared = a[a.length - 1] === b[b.length - 1];
  if (surnameShared && isShortFormOf(a[0]!, b[0]!)) return 'match'; // both non-empty per the check above

  // Reordered renderings ("Simpson, Homer Jay").
  const shared = a.filter((token) => setB.has(token));
  if (shared.length >= 2) return 'match';

  // Same surname, unfamiliar given name — a nickname we don't know how to
  // expand, or a family member. Not enough to condemn the switch on its own.
  if (surnameShared) return 'unknown';

  return 'mismatch';
}

/**
 * Discovery could not tell which patient records this account can reach.
 *
 * Thrown instead of returning `[]`, because the two mean opposite things and
 * callers decide something safety-relevant from the answer. An empty list is
 * "this account reaches no other chart, so reading is safe"; a discovery that
 * did not land is "unknown". While both were `[]` the natural check —
 * `targets.some(t => t.isSelected && !t.isSelf)` — read a failure as "not on a
 * family member's record" and let the read proceed.
 *
 * This is the same distinction the `SessionExpiredError` rethrow below already
 * drew for one error, extended to the rest.
 *
 * `reasons` carries statuses, surface names and MyChart's own URLs only —
 * never page text, which on a signed-in MyChart page starts with the patient's
 * name. That is also why this is a `CodedError`: the whole message is already
 * safe to log, and `code` is what a consumer branches on.
 */
export class ProxyDiscoveryFailedError extends CodedError {
  /** One entry per discovery surface that did not answer. */
  readonly reasons: string[];

  constructor(reasons: string[]) {
    super(
      'MYCHART_PROXY_DISCOVERY_FAILED',
      'Could not determine which patient records this MyChart account can access: '
      + reasons.join(' ')
      + ' This is not the same as having no family-member records: whether MyChart is currently on '
      + "the account holder's own chart is unknown, so nothing may be read on the assumption that it is."
    );
    this.name = 'ProxyDiscoveryFailedError';
    this.reasons = reasons;
  }
}

/**
 * What one discovery surface had to say. `answered: false` is the point of the
 * whole type: a surface that did not answer contributes nothing, where an
 * empty `targets` from one that did is a real "no other record".
 */
type SurfaceVerdict =
  | { answered: true; targets: ProxyTarget[] }
  | { answered: false; why: string };

/** The markup `parseProxyTargetsFromHomeHtml` reads, whether or not it parses. */
const PROXY_SELECTOR_MARKUP_RE = /proxySubjectLink|proxySubjects\.push\(/i;

/**
 * `/ProxySwitch` — the portal's own list, and the only discovery surface
 * captured from live instances rather than inferred (see this folder's
 * README). A payload that parses is authoritative even when its
 * `ProxySubjectList` is empty.
 */
async function discoverFromProxySwitchJson(
  mychartRequest: MyChartRequest,
  options?: AuthenticatedRequestOptions,
): Promise<SurfaceVerdict> {
  let resp: Response;
  let body: string;
  try {
    resp = await makeAuthenticatedRequest(mychartRequest, {
      path: `/ProxySwitch?noCache=${Math.random()}`,
      headers: {
        Accept: 'application/json, text/javascript, */*; q=0.01',
        'X-Requested-With': 'XMLHttpRequest',
      },
    }, options);
    body = await resp.text();
  } catch (error) {
    // An unrenewable expired session is a real answer, not a reason to fall
    // through to the HTML surface — that would just attempt a second re-login
    // and then parse a login page into "no proxy targets".
    if (error instanceof SessionExpiredError) throw error;
    return { answered: false, why: `GET /ProxySwitch failed: ${error instanceof Error ? error.message : String(error)}.` };
  }

  const failure = describeResponseFailure(resp, body, {});
  if (failure) return { answered: false, why: `GET /ProxySwitch answered ${failure.reason}.` };

  let json: ProxySwitch;
  try {
    json = rec<ProxySwitch>(JSON.parse(body));
  } catch {
    return { answered: false, why: 'GET /ProxySwitch did not answer with JSON.' };
  }
  if (!Array.isArray(json.ProxySubjectList)) {
    return { answered: false, why: 'GET /ProxySwitch answered JSON with no ProxySubjectList array.' };
  }

  const listed = json.ProxySubjectList.length;
  const targets = parseProxyTargetsFromJson(mychartRequest, json);
  // Records listed but none of them usable is a parse that failed, not an
  // account with nothing to switch to.
  if (listed > 0 && targets.length === 0) {
    return { answered: false, why: `GET /ProxySwitch listed ${listed} records but none could be read.` };
  }
  return { answered: true, targets };
}

/**
 * `/Home` — the selector anchors, or the React personalization payload. Both
 * shapes are inferred rather than captured (see this folder's README), so this
 * surface only claims "no records" for a page that came back healthy and
 * carries no selector markup at all. Selector markup that yields nothing is a
 * failed parse and says nothing about the account.
 */
async function discoverFromHomeHtml(
  mychartRequest: MyChartRequest,
  options?: AuthenticatedRequestOptions,
): Promise<SurfaceVerdict> {
  const resp = await makeAuthenticatedRequest(mychartRequest, { path: '/Home' }, options);
  const html = await resp.text();

  const failure = describeResponseFailure(resp, html, {});
  if (failure) return { answered: false, why: `GET /Home answered ${failure.reason}.` };

  const targets = parseProxyTargetsFromHomeHtml(mychartRequest, html);
  if (targets.length > 0) return { answered: true, targets };
  if (PROXY_SELECTOR_MARKUP_RE.test(html)) {
    return { answered: false, why: 'GET /Home carried the proxy selector markup but no record could be read from it.' };
  }
  return { answered: true, targets: [] };
}

/**
 * Every patient record this account can reach.
 *
 * An empty array means exactly one thing: the portal answered, and there is no
 * other chart to switch to. A discovery that could not establish that throws
 * `ProxyDiscoveryFailedError` rather than returning empty — the two decisions a
 * caller makes from the result are opposite, and returning `[]` for both is
 * what let a failure read as "safe to go on".
 *
 * To ask instead *which* record the portal is on, call `checkProxyContext`:
 * it answers that directly (`current`, `active`, `determinedBy`) rather than
 * leaving the caller to infer it from `isSelected` over this list, which
 * carries no selection flag at all on the script-block surface.
 */
export async function discoverProxyTargets(
  mychartRequest: MyChartRequest,
  options?: AuthenticatedRequestOptions,
): Promise<ProxyTarget[]> {
  const json = await discoverFromProxySwitchJson(mychartRequest, options);
  if (json.answered && json.targets.length > 0) {
    debugLog(`discovered targets source=proxy-switch-json count=${json.targets.length} [${summarizeTargets(json.targets)}]`);
    return json.targets;
  }
  if (!json.answered) debugLog('proxy-switch-json discovery failed', json.why);

  const html = await discoverFromHomeHtml(mychartRequest, options);
  if (html.answered) {
    debugLog(`discovered targets source=home-html count=${html.targets.length} [${summarizeTargets(html.targets)}]`);
    return html.targets;
  }
  debugLog('home-html discovery failed', html.why);

  // The JSON payload parsed and listed nothing. That is the portal's own
  // answer, and the most trustworthy surface here, so take it even though the
  // HTML fallback then went wrong.
  if (json.answered) {
    debugLog('discovered targets source=proxy-switch-json count=0 (empty payload)');
    return json.targets;
  }

  throw new ProxyDiscoveryFailedError([json.why, html.why]);
}

export async function verifyActiveProxyTarget(
  mychartRequest: MyChartRequest,
  options?: { proxyTargets?: ProxyTarget[] } & AuthenticatedRequestOptions
): Promise<{
  profileName: string | null;
  profileDob: string | null;
  proxyTargets: ProxyTarget[];
  selectedTarget: ProxyTarget | null;
  /** False when discovery could not tell which record is active at all. */
  selectionKnown: boolean;
}> {
  const renewOptions = { autoRenew: options?.autoRenew };
  const [profile, proxyTargets] = await Promise.all([
    getMyChartProfile(mychartRequest, renewOptions),
    options?.proxyTargets ? Promise.resolve(options.proxyTargets) : discoverProxyTargets(mychartRequest, renewOptions),
  ]);

  const selectionKnown = proxyTargets.some((entry) => entry.selectionKnown);
  const selectedTarget = proxyTargets.find((entry) => entry.selectionKnown && entry.isSelected) ?? null;
  const result = {
    profileName: profile?.name || null,
    profileDob: profile?.dob || null,
    proxyTargets,
    selectedTarget,
    selectionKnown,
  };

  debugLog(`verified profile name=${result.profileName ?? 'null'} dob=${result.profileDob ?? 'null'}`);
  debugLog(`selected target after verification=${selectedTarget ? `${selectedTarget.displayName}${selectedTarget.isSelected ? '*' : ''}` : 'null'} selectionKnown=${selectionKnown}`);
  return result;
}

/** Strings a human might type to mean "the account holder's own record". */
const SELF_QUERIES = new Set(['self', 'me', 'myself', 'my record', 'account holder']);

/**
 * Resolve a human-supplied string to exactly one record.
 *
 * Accepts, in order of precedence: a self alias ("me", "self"), an exact id, an
 * exact display name, or a unique case-insensitive partial name. Ambiguity is
 * always an error listing the candidates — guessing which patient was meant is
 * precisely the failure this codebase must never produce.
 */
export function findProxyTarget(targets: ProxyTarget[], query: string): ProxyTarget {
  const wanted = normalize(query);
  if (!wanted) throw new Error('Patient query is empty.');

  const describe = () => targets.map((t) => `'${t.displayName}'${t.isSelf ? ' (you)' : ''}`).join(', ');

  if (SELF_QUERIES.has(wanted)) {
    const selves = targets.filter((entry) => entry.isSelf);
    if (selves.length === 1) return selves[0]!;
    // Only one record is reachable at all, so it IS the account holder —
    // whether or not the portal bothered to flag it. This matters because the
    // HTML and script discovery surfaces are inferred rather than captured: a
    // single-record account whose markup we misparse must not get locked out
    // of a tool that has nothing to do with proxy access.
    if (targets.length === 1) return targets[0]!;
    throw new DetailedError(
      `Could not identify the account holder's own record among the ${targets.length} records this account can access.`,
      `Could not identify the account holder's own record among: ${describe()}.`,
    );
  }

  // Ids are opaque and exact — check them before any name matching so a record
  // can always be named unambiguously even if display names collide.
  const byId = targets.filter((entry) => entry.id === query.trim());
  if (byId.length === 1) return byId[0]!;

  const exact = targets.filter((entry) => normalize(entry.displayName) === wanted);
  if (exact.length === 1) return exact[0]!;
  if (exact.length > 1) {
    const rest = ' more than one patient record. Use --patient with the record id instead.';
    throw new DetailedError(`That name matches${rest}`, `'${query}' matches${rest}`);
  }

  const partial = targets.filter((entry) => normalize(entry.displayName).includes(wanted));
  if (partial.length === 1) return partial[0]!;
  if (partial.length > 1) {
    throw new DetailedError(
      `That name matches ${partial.length} patient records. Be more specific, or use the record id from list_proxy_targets.`,
      `'${query}' matches ${partial.length} patient records (${partial.map((t) => `'${t.displayName}'`).join(', ')}). Be more specific.`,
    );
  }

  throw new DetailedError(
    'No patient record matches that name. list_proxy_targets lists every record this account can access.',
    `No patient record matches '${query}'. Available: ${describe()}.`,
  );
}

export type ProxyContextCheck = {
  /** Every record this account can reach. Empty for single-record accounts. */
  targets: ProxyTarget[];
  /** The record the caller asked for. Null when the account has no proxy access. */
  wanted: ProxyTarget | null;
  /** The record the portal is actually on, as best we can determine. */
  current: ProxyTarget | null;
  /** True when the portal is already on `wanted`. */
  active: boolean;
  /**
   * How `current` was established: the portal's own selection flag, or by
   * matching the scraped profile name when the portal doesn't report one.
   * 'unknown' means neither worked and `active` must not be trusted.
   */
  determinedBy: 'selection-flag' | 'profile-name' | 'unknown';
};

/**
 * Report whether the portal is already on a given patient, WITHOUT changing
 * anything.
 *
 * This is the read-only counterpart to `switchProxyTarget`, for callers that
 * want to verify before acting rather than mutate a session as a side effect of
 * reading. Passing no query asks about the account holder.
 *
 * Where the portal reports a selection, that's used. Where it doesn't — the
 * script-block discovery surface never does — the active record is inferred by
 * comparing the scraped profile against each known record, which is stronger
 * evidence than a flag anyway.
 */
export async function checkProxyContext(
  mychartRequest: MyChartRequest,
  query?: string,
  options?: { discoveredTargets?: ProxyTarget[] } & AuthenticatedRequestOptions
): Promise<ProxyContextCheck> {
  const renewOptions = { autoRenew: options?.autoRenew };
  const targets = options?.discoveredTargets ?? await discoverProxyTargets(mychartRequest, renewOptions);
  if (targets.length === 0) {
    return { targets, wanted: null, current: null, active: true, determinedBy: 'unknown' };
  }

  const wanted = findProxyTarget(targets, query ?? 'me');

  const flagged = targets.find((entry) => entry.selectionKnown && entry.isSelected);
  if (flagged) {
    return {
      targets,
      wanted,
      current: flagged,
      active: flagged.id === wanted.id,
      determinedBy: 'selection-flag',
    };
  }

  // No selection flag: ask the profile page who we are.
  const profile = await getMyChartProfile(mychartRequest, renewOptions);
  const profileName = profile?.name || '';
  const byName = profileName
    ? targets.filter((entry) => compareProfileNames(entry.displayName, profileName) === 'match')
    : [];

  const namedCurrent = byName.length === 1 ? byName[0] : undefined;
  if (namedCurrent) {
    return {
      targets,
      wanted,
      current: namedCurrent,
      active: namedCurrent.id === wanted.id,
      determinedBy: 'profile-name',
    };
  }

  return { targets, wanted, current: null, active: false, determinedBy: 'unknown' };
}

/**
 * Whether the session is on the account holder's own chart: true, also for an
 * account that reaches no other record; false when it is on another record;
 * null when the portal can't tell which record is active. Read-only.
 *
 * A login's `activePatient.isAccountHolder` costs nothing but is often null
 * (most instances' `/Home` carries no selection flag); this spends the requests
 * to settle it. A caller that must never read someone else's chart treats null
 * like false. Throws ProxyDiscoveryFailedError when no surface answered.
 */
export async function isOnAccountHolder(
  mychartRequest: MyChartRequest,
  options?: AuthenticatedRequestOptions,
): Promise<boolean | null> {
  const check = await checkProxyContext(mychartRequest, undefined, options);
  if (check.targets.length === 0) return true;
  return check.determinedBy === 'unknown' ? null : check.active;
}

/**
 * Make sure the session is on the account holder's own chart. Returns when it
 * is, also on an account that reaches no other record; switches back to it
 * when another record is active; throws when it can't make sure.
 *
 * For a caller that must only ever read the account holder's own chart. Throws
 * `MYCHART_ACCOUNT_OWNER_NOT_SELECTED` when the switch back didn't land on it
 * or the portal still can't tell which record is active, and passes through an
 * error that already carries a code (`MYCHART_PROXY_DISCOVERY_FAILED` when no
 * surface answered, `MYCHART_SESSION_EXPIRED`).
 */
export async function ensureAccountOwnerIsSelected(
  mychartRequest: MyChartRequest,
  options?: AuthenticatedRequestOptions,
): Promise<void> {
  const check = await checkProxyContext(mychartRequest, undefined, options);
  if (check.targets.length === 0) return;
  if (check.determinedBy !== 'unknown' && check.active) return;
  if (check.wanted) {
    try {
      await switchProxyTarget(mychartRequest, { self: true }, { discoveredTargets: check.targets, autoRenew: options?.autoRenew });
    } catch (error) {
      if (myChartErrorCode(error)) throw error;
      throw accountOwnerNotSelected('switching back to it did not land on it.');
    }
    if ((await isOnAccountHolder(mychartRequest, options)) === true) return;
    throw accountOwnerNotSelected('after switching back to it, the portal still does not say it is the active record.');
  }
  throw accountOwnerNotSelected('the portal lists no record as the account holder\'s own.');
}

function accountOwnerNotSelected(why: string): CodedError {
  return new CodedError('MYCHART_ACCOUNT_OWNER_NOT_SELECTED', `Could not make the account holder's own record the active one: ${why}`);
}

/**
 * Run `fn` with the portal pointed at `target`.
 *
 * MyChart has no per-request patient parameter — the active record is
 * server-side session state, reached only by following a switch URL. That makes
 * "which patient am I reading?" invisible at the call site and, because
 * sessions are resumed from cached cookies, it can persist across processes.
 * This wrapper puts the target back at the call site: state the patient you
 * mean, every time, and let the switching be an implementation detail.
 *
 * Passing no target means the account holder — explicitly, not "whoever the
 * session happens to be pointed at". The switch is skipped when the portal
 * already reports the wanted record as active, so the common case costs one
 * discovery request rather than a full switch.
 *
 * Accounts with no proxy access have no proxy surface at all; there `fn` simply
 * runs.
 */
/**
 * Record which patient record this session is on, and arm the restore hook
 * session renewal uses to put it back after a silent re-login. Set together
 * on purpose: renewal fails closed if it ever finds a recorded non-self
 * target without a restore hook (see sessionRenewal.ts). The hook re-runs the
 * verified switch with autoRenew: false, so it can only ever fail, never
 * re-enter renewal.
 */
function recordActiveTarget(
  mychartRequest: MyChartRequest,
  resolved: Pick<ProxyTarget, 'id' | 'isSelf' | 'displayName'>,
): void {
  mychartRequest.activeProxyTarget = {
    id: resolved.id,
    isSelf: resolved.isSelf,
    displayName: resolved.displayName,
  };
  mychartRequest.restoreProxyContext = async () => {
    await switchProxyTarget(
      mychartRequest,
      resolved.isSelf ? { self: true } : { id: resolved.id },
      { autoRenew: false },
    );
  };
}

export async function withProxyTarget<T>(
  mychartRequest: MyChartRequest,
  target: ProxyTargetSelector | string | undefined,
  fn: () => Promise<T>
): Promise<T> {
  const discovered = await discoverProxyTargets(mychartRequest);

  if (discovered.length === 0) {
    if (typeof target === 'string' || (target && (target.id !== undefined || target.displayName))) {
      throw new Error('This account has access to only one patient record, so a patient cannot be selected.');
    }
    return fn();
  }

  const resolved = typeof target === 'string'
    ? findProxyTarget(discovered, target)
    : resolveTarget(discovered, target ?? { self: true });

  // Already there — don't pay for a redirect chain we don't need. Still record
  // the intent: if the session expires inside fn(), automatic renewal must
  // know which record to restore even though no switch happened on this call.
  if (resolved.selectionKnown && resolved.isSelected) {
    recordActiveTarget(mychartRequest, resolved);
  } else {
    await switchProxyTarget(
      mychartRequest,
      resolved.isSelf ? { self: true } : { id: resolved.id },
      { discoveredTargets: discovered }
    );
  }

  return fn();
}

export async function switchProxyTarget(
  mychartRequest: MyChartRequest,
  target: ProxyTargetSelector,
  options?: { discoveredTargets?: ProxyTarget[] } & AuthenticatedRequestOptions
): Promise<{ target: ProxyTarget; verifiedProfileName: string | null; verifiedDob: string | null }> {
  const renewOptions = { autoRenew: options?.autoRenew };
  const discovered = options?.discoveredTargets ?? await discoverProxyTargets(mychartRequest, renewOptions);
  if (discovered.length === 0) {
    throw new Error('No proxy targets were discovered for this session.');
  }

  const resolved = resolveTarget(discovered, target);
  debugLog('chosen target=', resolved);

  if (resolved.isSelf) {
    const explicitSelf = target.self === true
      || (target.id !== undefined && (target.id === '' || target.id === resolved.id))
      || (!!target.displayName && normalize(target.displayName) === normalize(resolved.displayName));
    if (!explicitSelf) {
      throw new Error('Refusing to switch to self without an explicit self target request.');
    }
  }

  await followProxySwitchChain(mychartRequest, resolved.linkUrl);
  const refreshedTargets = await discoverProxyTargets(mychartRequest, renewOptions);
  const verified = await verifyActiveProxyTarget(mychartRequest, { proxyTargets: refreshedTargets, autoRenew: options?.autoRenew });
  const selected = verified.selectedTarget;

  // Compare the patient the portal is now showing us against the one we asked
  // for. Never trust `IsSelected` alone — scraping the wrong patient's chart is
  // the worst failure mode this app has.
  const identity = compareProfileNames(resolved.displayName, verified.profileName || '');

  // The sharpest signal available: the profile we landed on matches a
  // *different* record in the list. That is a switch that went to the wrong
  // patient — most often a sibling, whom a surname comparison alone would wave
  // through — and it is never acceptable.
  if (identity !== 'match' && verified.profileName) {
    // The same person's record linked from another org ("Marge (Springfield General)" next to
    // "Marge (Shelbyville Clinic)") is not an impostor.
    const impostor = refreshedTargets.find((entry) =>
      entry.id !== resolved.id
      && compareProfileNames(entry.displayName, resolved.displayName) !== 'match'
      && compareProfileNames(entry.displayName, verified.profileName!) === 'match');
    if (impostor) {
      throw new DetailedError(
        'Proxy switch landed on the wrong patient: the portal is showing another record on this account, ' +
        'not the one asked for.',
        `Proxy switch landed on the wrong patient: asked for '${resolved.displayName}', ` +
        `portal is showing '${verified.profileName}' (${impostor.displayName}).`,
      );
    }
  }

  if (identity === 'mismatch') {
    throw new DetailedError(
      "Proxy switch landed on the wrong patient: the portal's profile does not match the record asked for.",
      `Proxy switch landed on the wrong patient: asked for '${resolved.displayName}', ` +
      `portal reports '${verified.profileName}'.`,
    );
  }

  // Remember which record this session is now on. Automatic session renewal
  // (sessionRenewal.ts) reads this to restore the context after a re-login,
  // which resets MyChart to the account holder server-side.
  const recordSwitch = () => recordActiveTarget(mychartRequest, resolved);

  if (verified.selectionKnown) {
    const confirmed = resolved.isSelf ? !!selected?.isSelf : !!selected && selected.id === resolved.id;
    if (!confirmed) {
      throw new Error('Proxy target switch could not be confirmed after redirect chain.');
    }
    recordSwitch();
    return {
      target: selected!,
      verifiedProfileName: verified.profileName,
      verifiedDob: verified.profileDob,
    };
  }

  // Discovery could not report a selection flag (the script-block fallback).
  // The profile name is then the only evidence available, so require it.
  if (identity !== 'match') {
    const lead = 'Proxy target switch could not be confirmed: the portal does not report which record is active, ';
    throw new DetailedError(
      lead + 'and its profile name could not be matched against the record asked for.',
      lead + `and the profile name ('${verified.profileName ?? 'unknown'}') could not be matched against ` +
      `'${resolved.displayName}'.`,
    );
  }

  const refreshed = refreshedTargets.find((entry) => entry.id === resolved.id) ?? resolved;
  recordSwitch();
  return {
    target: { ...refreshed, isSelected: true },
    verifiedProfileName: verified.profileName,
    verifiedDob: verified.profileDob,
  };
}
