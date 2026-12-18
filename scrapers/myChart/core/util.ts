// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import * as cheerio from 'cheerio';
import { logger } from '../../../shared/logger';
import type { MyChartErrorCode } from '../../../shared/errorCodes';


export function getRequestVerificationTokenFromBody(html: string): string | undefined {
  const $ = cheerio.load(html);

  const tokenEle = $('input[name="__RequestVerificationToken"]')

  const requestVerificationToken = tokenEle?.[0]?.attribs?.value

  if (!requestVerificationToken) {
    logger.debug('could not find request verification token')
    return undefined;
  }

  return requestVerificationToken;

}

/**
 * A MyChart activity page that carried no `__RequestVerificationToken`. The
 * API behind every activity refuses a request without one, so there is no
 * honest way to continue — and returning an empty result here is how "the
 * session died" used to read as "this patient has no allergies".
 */
export class MissingVerificationTokenError extends Error {
  readonly code: MyChartErrorCode = 'MYCHART_NO_VERIFICATION_TOKEN';

  constructor(pagePath: string) {
    super(
      `No request verification token on ${pagePath}. The session may have expired, or this ` +
        'instance does not serve that activity.',
    );
    this.name = 'MissingVerificationTokenError';
  }
}

/** The page's antiforgery token, or a {@link MissingVerificationTokenError}. */
export function requireVerificationToken(html: string, pagePath: string): string {
  const token = getRequestVerificationTokenFromBody(html);
  if (!token) throw new MissingVerificationTokenError(pagePath);
  return token;
}

/**
 * The build fingerprint on a MyChart page.
 *
 * `core-4-header` is the bundle whose hash tracks the release most cleanly of
 * the ones every page carries: the per-file `?v=` hashes (`common.css`,
 * `override.css`) are near-unique per host because they compile in the org's
 * own theme, and the locale bundles (`core-2-en-us`) split the same release
 * across locales. This one is org-independent and locale-independent.
 */
export function parseBuildHash(html: string): string | null {
  return /\/bundles\/core-4-header\?v=([^"'&]+)/i.exec(html)?.[1] ?? null;
}

/**
 * Sentinel returned by parseMyChartDate for missing/unparseable input.
 * Negative-infinity sorts before any valid date (including pre-1970),
 * so a newest-first sort using this key always places undated items last.
 */
export const MISSING_DATE = Number.NEGATIVE_INFINITY;

/**
 * Parse a MyChart date string (ISO 8601 preferred, falls back to human
 * display like "May 12, 2026 8:56 PM") into epoch milliseconds.
 * Returns MISSING_DATE for empty/unparseable input so undated items sort
 * after any valid date (including pre-1970) in newest-first comparisons.
 */
export function parseMyChartDate(s: string | undefined | null): number {
  if (!s) return MISSING_DATE;
  const ms = Date.parse(s);
  return Number.isNaN(ms) ? MISSING_DATE : ms;
}

/**
 * Sort items newest-first in place using a date extractor. Items returning
 * MISSING_DATE from the key fn land at the end. Returns the same array.
 */
export function sortNewestFirstByDate<T>(items: T[], keyFn: (item: T) => number): T[] {
  return items.sort((a, b) => keyFn(b) - keyFn(a));
}
