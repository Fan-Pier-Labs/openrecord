// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { makeAuthenticatedRequest } from '../core/makeAuthenticatedRequest';
import * as cheerio from 'cheerio';
import * as tough from 'tough-cookie';
import type { MyChartRequest } from '../core/myChartRequest';
import type { RawCollector } from '../core/rawResponse';
import type { RequestConfig } from '../core/types';
import { fetchSessionCsrfToken } from '../core/csrf';
import { scraperFetch } from '../../http';
import {
  detectImagingViewerVendor,
  isEunityViewerUrl,
  type UnsupportedImagingViewer,
  unsupportedImagingViewer,
} from './imagingViewerVendor';
import { logger } from '../../../shared/logger';

export interface FdiContext {
  fdi: string;
  ord: string;
}

export interface ImagingViewerSession {
  /** The SAML URL from FdiData - opens the image viewer when navigated to in a browser */
  samlUrl: string;
  /** The eUnity viewer URL (only available after following SAML chain) */
  viewerUrl?: string;
  /** JSESSIONID cookie for eUnity (only available after following SAML chain) */
  jsessionId?: string;
}

/**
 * Extract `data-fdi-context` (containing fdi and ord params) from report content HTML.
 * This is embedded in the HTML returned by the LoadReportContent API when the report
 * has an associated image viewer link.
 */
export function extractFdiContext(reportContentHtml: string): FdiContext | null {
  const $ = cheerio.load(reportContentHtml);
  const fdiElement = $('[data-fdi-context]');
  if (fdiElement.length === 0) return null;

  try {
    const raw = fdiElement.attr('data-fdi-context');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.fdi && parsed.ord) {
      return { fdi: parsed.fdi, ord: parsed.ord };
    }
  } catch {
    // data-fdi-context wasn't valid JSON
  }
  return null;
}

/**
 * Extract the fdi/ord pair from a result's `fdiLink.redirectUrl`.
 *
 * Some instances (observed on Mass General Brigham) never embed a
 * `data-fdi-context` attribute in the report HTML — instead each result
 * carries a structured `fdiLink` whose redirectUrl is
 * `/Extensibility/Redirection/FdiRedirection?fdi=…&ord=…`, the same pair the
 * FdiData API takes. The tokens are MyChart's own `WP-…` encoding and contain
 * no `%` escapes, so URLSearchParams returns them verbatim.
 */
export function extractFdiContextFromFdiLink(redirectUrl: string): FdiContext | null {
  const queryStart = redirectUrl.indexOf('?');
  if (queryStart < 0) return null;
  const params = new URLSearchParams(redirectUrl.slice(queryStart + 1));
  const fdi = params.get('fdi');
  const ord = params.get('ord');
  if (!fdi || !ord) return null;
  return { fdi, ord };
}

/** What `/api/report-content/LoadReportContent` answers. Read it through `rec<ReportContent>()`. */
export type ReportContent = {
  reportContent?: string;
  reportCss?: string;
  baseFontSize?: number;
  stylesheets?: string[];
}

/**
 * Call the FdiData API to get the SAML URL that leads to the eUnity image viewer.
 *
 * Flow: MyChart → FdiData → SAML STS URL → (browser follows SAML chain) → eUnity viewer
 *
 * With a `collector`, the FdiData exchange is recorded in the caller's raw
 * envelope (the CSRF token fetch is not — it is session plumbing, not data).
 */
export async function getImageViewerSamlUrl(
  mychartRequest: MyChartRequest,
  fdiContext: FdiContext,
  collector?: RawCollector,
): Promise<ImagingViewerSession | null> {
  const token = await fetchSessionCsrfToken(mychartRequest);
  if (!token) {
    logger.debug('Could not get CSRF token for FdiData');
    return null;
  }

  const config: RequestConfig = {
    path: `/Extensibility/Redirection/FdiData?fdi=${encodeURIComponent(fdiContext.fdi)}&ord=${encodeURIComponent(fdiContext.ord)}&patientIndex=undefined&noCache=${Math.random()}`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: `__RequestVerificationToken=${encodeURIComponent(token)}`,
    followRedirects: false,
  };

  let status: number;
  let ok: boolean;
  let data: unknown;
  if (collector) {
    // Best-effort: an order without a working viewer is still an order, so a
    // failed FdiData exchange is recorded and reported as "no viewer".
    const recorded = await collector.send(config, { tolerateFailure: true });
    ({ status, ok } = recorded.response);
    data = recorded.body;
  } else {
    const res = await makeAuthenticatedRequest(mychartRequest, config);
    ({ status, ok } = res);
    data = ok ? ((await res.json()) as unknown) : undefined;
  }

  if (!ok) {
    logger.debug('FdiData request failed:', status);
    return null;
  }

  const url = (data as { url?: unknown } | null)?.url;
  if (typeof url !== 'string' || !url) {
    logger.debug('FdiData response missing URL');
    return null;
  }

  return { samlUrl: url };
}

/**
 * Where the imaging handoff ended up.
 *
 * Four outcomes, and they are not interchangeable:
 *  - `kind: 'eunity'` — an authenticated session on a viewer we can download from.
 *  - `kind: 'pureweb'` — an authenticated session on Fujifilm PureWeb — see
 *    [`../pureweb/`](../pureweb/) for how that session turns into images.
 *  - `kind: 'unsupported'` — the chain completed and landed on a viewer that is
 *    neither of those. **Terminal**: retrying cannot change which viewer the
 *    organization runs. Fall back to opening the viewer link in a browser.
 *  - `null` — the chain itself did not complete (a non-2xx hop, a redirect with
 *    no target, a network error, or more hops than the step limit allows).
 *    That is a failure, and worth retrying.
 */
export type ImagingViewerHandoff =
  | {
      kind: 'eunity';
      viewerUrl: string;
      jsessionId: string;
      cookieJar: tough.CookieJar;
      viewerBody: string;
    }
  | {
      kind: 'pureweb';
      /** The scheme+host the rest of the PureWeb pipeline calls back into, e.g. `https://fujimobility.<org>.org`. */
      viewerOrigin: string;
      jsessionId: string;
      cookieJar: tough.CookieJar;
    }
  | { kind: 'unsupported'; viewer: UnsupportedImagingViewer };

/**
 * The final eUnity landing page answers 500 to the scraper's default agent
 * and renders for a browser's; the app's own viewer walker already carries
 * these exact headers successfully on the same chart.
 */
const EUNITY_BROWSER_HEADERS: Readonly<Record<string, string>> = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
  Accept:
    'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Sec-Ch-Ua': '"Chromium";v="141", "Not?A_Brand";v="24"',
  'Sec-Ch-Ua-Mobile': '?0',
  'Sec-Ch-Ua-Platform': '"macOS"',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'same-origin',
};

/**
 * Follow the SAML chain from the STS URL to get an eUnity viewer session.
 *
 * Chain: STS URL → HTML form with SAMLResponse → POST to redirect endpoint →
 *        meta-refresh to selfauth → 302 redirect chain → eUnity server
 *
 * Uses its own cookie jar, and returns it alongside viewerUrl and jsessionId
 * so callers can keep making authenticated requests to eUnity.
 *
 * A chain that completes somewhere other than eUnity answers
 * `kind: 'unsupported'` rather than null — see {@link ImagingViewerHandoff}.
 *
 * TODO: this should be the session's jar, not a second one. The original
 * reason given was to avoid "polluting" the MyChart jar, which doesn't hold —
 * tough-cookie scopes every cookie to its domain, so eUnity's cookies could
 * never have reached MyChart requests in the first place. The real difference
 * is the other direction: starting empty means the first hop, which is on the
 * MyChart host, goes out without the session cookies it would otherwise carry.
 * It works today because the STS URL is itself an authenticated token, but
 * unifying is a change to the live imaging path and wants a real-instance test
 * rather than a drive-by.
 */
export async function followSamlChain(
  _mychartRequest: MyChartRequest,
  samlUrl: string
): Promise<ImagingViewerHandoff | null> {
  const jar = new tough.CookieJar();

  // Helper: make a request against this chain's jar, manually following
  // redirects. Headers, the per-host permit and the deadline come from scraperFetch.
  // The SAML loop below carries `body`/`contentType` as locals that are undefined
  // on the GET hops, so they're `| undefined` rather than merely optional.
  async function req(url: string, opts: { method?: string | undefined; body?: string | undefined; contentType?: string | undefined } = {}) {
    const headers: Record<string, string> = { ...EUNITY_BROWSER_HEADERS };
    if (opts.contentType) headers['Content-Type'] = opts.contentType;
    return scraperFetch(url, {
      method: opts.method || 'GET',
      redirect: 'manual',
      headers,
      // A bodyless hop omits the key rather than sending `body: undefined`.
      ...(opts.body !== undefined ? { body: opts.body } : {}),
    }, { cookieJar: jar });
  }

  async function makeViewerResult(viewerUrl: string, viewerBody: string): Promise<ImagingViewerHandoff> {
    const eunityOrigin = new URL(viewerUrl).origin;
    const jsessionCookies = await jar.getCookies(eunityOrigin);
    const jsession = jsessionCookies.find(c => c.key === 'JSESSIONID');
    return { kind: 'eunity', viewerUrl, jsessionId: jsession?.value ?? '', cookieJar: jar, viewerBody };
  }

  async function makePureWebResult(viewerUrl: string): Promise<ImagingViewerHandoff> {
    const viewerOrigin = new URL(viewerUrl).origin;
    const jsessionCookies = await jar.getCookies(viewerOrigin);
    const jsession = jsessionCookies.find(c => c.key === 'JSESSIONID');
    return { kind: 'pureweb', viewerOrigin, jsessionId: jsession?.value ?? '', cookieJar: jar };
  }

  /**
   * The chain arrived somewhere that is not an eUnity viewer URL. Name the
   * vendor if we can — the answer is "unsupported" either way, unless it's
   * PureWeb, which this pipeline can drive (see {@link makePureWebResult}), or
   * an eUnity page reached on an unfamiliar path, which fingerprints as eUnity
   * and is driven the same way as a viewer reached on `/e/viewer`.
   */
  async function makeUnsupportedResult(viewerUrl: string, viewerBody: string): Promise<ImagingViewerHandoff> {
    const vendor = detectImagingViewerVendor(viewerUrl, viewerBody);
    if (vendor === 'pureweb') {
      logger.debug(`SAML chain reached a PureWeb viewer at ${new URL(viewerUrl).origin}`);
      return makePureWebResult(viewerUrl);
    }
    if (vendor === 'eunity') {
      logger.debug(`SAML chain reached an eUnity viewer at ${new URL(viewerUrl).origin}`);
      return makeViewerResult(viewerUrl, viewerBody);
    }
    const viewer = unsupportedImagingViewer(vendor, viewerUrl);
    logger.debug(`SAML chain reached an unsupported viewer (${viewer.vendor}) at ${viewer.viewerOrigin}`);
    return { kind: 'unsupported', viewer };
  }

  try {
    let url = samlUrl;
    let method = 'GET';
    let body: string | undefined;
    let contentType: string | undefined;
    let maxSteps = 15;

    while (maxSteps > 0) {
      maxSteps--;
      const res = await req(url, { method, body, contentType });

      // HTTP redirect — follow it. Any 3xx is a redirect: browsers and
      // `fetch` follow 308 too, and the portal's chain has used it.
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) break;
        url = new URL(loc, url).href;
        logger.debug(`  [SAML] ${res.status} -> ${url}`);
        method = 'GET';
        body = undefined;
        contentType = undefined;

        // Check if we've reached eUnity (detected by /e/viewer path)
        if (isEunityViewerUrl(url)) {
          const viewerRes = await req(url);
          return await makeViewerResult(url, viewerRes.status === 200 ? await viewerRes.text() : '');
        }
        continue;
      }

      // 200 response — check for meta-refresh or auto-submit form
      if (res.status === 200) {
        const html = await res.text();
        logger.debug(`  [SAML] 200 at ${url} (${html.length} chars)`);
        if (html.length < 3000) logger.debug(`  [SAML] Body: ${html.substring(0, 2000)}`);

        // Check for meta-refresh: <meta http-equiv="refresh" content="0;URL='https://...'">
        const metaMatch = (/http-equiv="refresh"\s+content="[^"]*URL='([^']+)'/i.exec(html)) ??
                          (/http-equiv="refresh"\s+content="[^"]*url=([^"'\s>]+)/i.exec(html));
        if (metaMatch) {
          url = new URL(metaMatch[1]!, url).href; // both patterns have one mandatory capture group; noUncheckedIndexedAccess
          method = 'GET';
          body = undefined;
          contentType = undefined;
          continue;
        }

        // Check for JavaScript redirect (e.g. window.location.href = '...')
        // The redirecttoviewer page uses JS to redirect to eUnity
        const jsRedirectMatch = /(?:window|document)\.location\.href\s*=\s*(?:url\d*|'([^']+)'|"([^"]+)")/i.exec(html);
        if (jsRedirectMatch) {
          // If it's a variable reference (url2, url3), extract the URL from the var declaration
          let targetUrl = jsRedirectMatch[1] || jsRedirectMatch[2];
          if (!targetUrl) {
            // Variable reference — look for the var declaration
            const varMatch = /var\s+url\s*=\s*'([^']+)'/.exec(html);
            if (varMatch) {
              targetUrl = varMatch[1]!.replace(/&amp;/g, '&'); // pattern has one mandatory capture group; noUncheckedIndexedAccess
            }
          }
          if (targetUrl) {
            url = new URL(targetUrl, url).href;
            method = 'GET';
            body = undefined;
            contentType = undefined;
            logger.debug(`  [SAML] JS redirect -> ${url}`);
            continue;
          }
        }

        // Check for auto-submit SAML form
        const $ = cheerio.load(html);
        const form = $('form');
        if (form.length > 0) {
          const action = form.attr('action');
          if (action) {
            const formData = new URLSearchParams();
            form.find('input[type="hidden"]').each((_, el) => {
              const name = $(el).attr('name');
              const value = $(el).attr('value');
              if (name) formData.set(name, value || '');
            });
            url = new URL(action, url).href;
            method = 'POST';
            body = formData.toString();
            contentType = 'application/x-www-form-urlencoded';
            continue;
          }
        }

        if (isEunityViewerUrl(url)) {
          return await makeViewerResult(url, html);
        }

        // The chain completed and this is the end of it, but it isn't eUnity —
        // an organization running another viewer vendor. Distinguishable from a
        // broken chain, which falls out of the loop as null below.
        logger.debug('SAML chain stopped at:', url);
        return await makeUnsupportedResult(url, html);
      }

      // Other status
      logger.debug(`SAML chain unexpected status ${res.status} at ${url}`);
      break;
    }

    logger.debug('SAML chain did not reach eUnity viewer');
    return null;
  } catch (err) {
    logger.debug('Error following SAML chain:', (err as Error).message);
    return null;
  }
}

/**
 * The image URLs an eUnity viewer page draws, one per series, in page order.
 *
 * The viewer's theme page renders each series as
 * `<img src="wado/?requestType=XERO&studyUID=…&seriesUID=…&objectUID=…">`, and
 * that URL answers a JPEG at the viewer's own resolution to the viewer's
 * cookies. Markup as reported by one downstream consumer on one health system;
 * not yet captured here. Duplicate `objectUID`s are one picture.
 */
export function parseWadoUrls(viewerHtml: string, viewerUrl: string): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();
  for (const match of viewerHtml.matchAll(/<img\b[^>]*\bsrc="(wado\/\?[^"]+)"/g)) {
    let url: URL;
    try {
      url = new URL(match[1]!.replace(/&amp;/g, '&'), viewerUrl);
    } catch {
      continue;
    }
    const objectUID = url.searchParams.get('objectUID');
    if (!objectUID || !url.searchParams.get('seriesUID') || seen.has(objectUID)) continue;
    seen.add(objectUID);
    urls.push(url.href);
  }
  return urls;
}
