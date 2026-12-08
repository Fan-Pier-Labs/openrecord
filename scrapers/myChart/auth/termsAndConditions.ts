// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import * as cheerio from 'cheerio';
import type { MyChartRequest } from '../core/myChartRequest';
import { getRequestVerificationTokenFromBody } from '../core/util';
import { logger } from '../../../shared/logger';

/**
 * Did this response land on MyChart's Terms & Conditions wall?
 *
 * The URL check is the reliable one. The body check is a fallback for instances
 * that serve the wall without a recognizable URL, and it excludes `/home`
 * because a Home page's own CSS/JS links reference `termsconditions` — UCSF's
 * Home page matched on the body alone and sent every login into the T&C flow.
 */
export function landedOnTermsAndConditions(url: string, body: string): boolean {
  const urlLower = url.toLowerCase();
  const bodyLower = body.toLowerCase();
  return urlLower.includes('termsconditions') || (bodyLower.includes('terms and conditions') && !urlLower.includes('/home'));
}

/**
 * What happened at the T&C wall.
 *
 * `refused` is the caller's own choice, not a failure: it asked not to accept.
 * `failed` means we tried to accept and MyChart kept us on the wall.
 */
export type TermsOutcome = 'accepted' | 'refused' | 'failed';

/**
 * Apply the caller's terms policy at the wall.
 *
 * Accepting is a legal act on the person's account, so a caller that has nobody
 * present passes `acceptTerms: false` and gets `refused` instead — see
 * docs/login-modes.md. `undefined` accepts, which is what every caller did
 * before the option existed.
 */
export async function resolveTermsAndConditions(
  mychartRequest: MyChartRequest,
  acceptTerms: boolean | undefined,
): Promise<TermsOutcome> {
  if (acceptTerms === false) {
    logger.debug('[terms] Terms & Conditions presented; caller asked not to accept');
    return 'refused';
  }
  return (await acceptTermsAndConditions(mychartRequest)) ? 'accepted' : 'failed';
}

/**
 * Accept MyChart's Terms & Conditions on behalf of the user.
 *
 * Some MyChart instances present a T&C page
 * after login/2FA that must be accepted before any other page or API will work.
 * Every request redirects to /Authentication/TermsConditions until accepted.
 *
 * Called during login/2FA when the T&C page is detected, unless the caller
 * passed `acceptTerms: false` — go through `resolveTermsAndConditions` rather
 * than calling this directly, so that choice is honored.
 *
 * Returns true if T&C was accepted successfully, false if it failed.
 */
export async function acceptTermsAndConditions(mychartRequest: MyChartRequest): Promise<boolean> {
  // Navigate to the T&C page
  const res = await mychartRequest.makeRequest({ path: '/Authentication/TermsConditions' });
  const body = await res.text();

  const $ = cheerio.load(body);

  // Extract the CSRF token from the T&C page
  const csrfToken = getRequestVerificationTokenFromBody(body);

  // Look for a form on the page
  const form = $('form');
  let formAction = '';
  if (form.length > 0) {
    formAction = form.attr('action') || '';
  }

  // Collect all hidden form fields
  const formFields: Record<string, string> = {};
  $('input[type="hidden"]').each((_, el) => {
    const name = $(el).attr('name');
    const value = $(el).attr('value') || '';
    if (name) {
      formFields[name] = value;
    }
  });

  if (!csrfToken) {
    logger.debug('[terms] No CSRF token found on Terms & Conditions page');
    return false;
  }

  // Build form-encoded body with all hidden fields
  const formBody = Object.entries(formFields)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

  // Determine the POST URL
  let postPath = formAction;
  if (!postPath || postPath === '#') {
    // Use path (not root-relative) so makeRequest prepends the firstPathPart
    postPath = '/Authentication/TermsConditions';
  }

  // If the form action starts with "/" it's a root-relative path that already
  // includes the firstPathPart (e.g. "/MyChart/Authentication/TermsConditions").
  // Convert it to an absolute URL to avoid makeRequest prepending firstPathPart again.
  const isAbsolute = postPath.startsWith('http');
  const isRootRelative = postPath.startsWith('/') && formAction && formAction !== '#';
  let requestConfig: { url?: string; path?: string };
  if (isAbsolute) {
    requestConfig = { url: postPath };
  } else if (isRootRelative) {
    // Form action from the page already includes firstPathPart
    requestConfig = { url: `${mychartRequest.protocol}://${mychartRequest.hostname}${postPath}` };
  } else {
    // Fallback or relative path — let makeRequest prepend firstPathPart
    requestConfig = { path: postPath };
  }

  logger.debug('[terms] Posting T&C acceptance to:', postPath);
  logger.debug('[terms] Form fields:', Object.keys(formFields).join(', '));

  const acceptResp = await mychartRequest.makeRequest({
    ...requestConfig,
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formBody,
  });

  const acceptBody = await acceptResp.text();
  const acceptUrl = acceptResp.url || '';

  // Check if we're no longer on the T&C page
  if (!acceptUrl.toLowerCase().includes('termsconditions') &&
      !acceptBody.toLowerCase().includes('termsconditions')) {
    logger.debug('[terms] Terms & Conditions accepted successfully');
    return true;
  }

  // If still on T&C, try clicking accept links
  logger.debug('[terms] First POST did not clear T&C page');
  logger.debug('[terms] Response status:', acceptResp.status);

  // Look for accept buttons/links
  const $accept = cheerio.load(acceptBody);
  const acceptLinks: string[] = [];
  $accept('a, button').each((_, el) => {
    const text = $accept(el).text().toLowerCase().trim();
    if (text.includes('accept') || text.includes('agree') || text.includes('continue') || text.includes('i accept')) {
      const href = $accept(el).attr('href');
      if (href) acceptLinks.push(href);
    }
  });

  for (const link of acceptLinks) {
    logger.debug('[terms] Trying accept link:', link);
    const linkIsAbsolute = link.startsWith('http');
    const linkIsRootRelative = link.startsWith('/');
    let linkConfig: { url?: string; path?: string };
    if (linkIsAbsolute) {
      linkConfig = { url: link };
    } else if (linkIsRootRelative) {
      linkConfig = { url: `${mychartRequest.protocol}://${mychartRequest.hostname}${link}` };
    } else {
      linkConfig = { path: link };
    }
    const linkResp = await mychartRequest.makeRequest(linkConfig);
    const linkBody = await linkResp.text();
    const linkUrl = linkResp.url || '';

    if (!linkUrl.toLowerCase().includes('termsconditions') &&
        !linkBody.toLowerCase().includes('termsconditions')) {
      logger.debug('[terms] Terms & Conditions accepted via link');
      return true;
    }
  }

  logger.debug('[terms] Could not accept Terms & Conditions');
  return false;
}
