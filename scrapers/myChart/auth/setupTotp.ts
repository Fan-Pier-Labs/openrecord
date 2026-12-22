// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { makeAuthenticatedRequest } from '../core/makeAuthenticatedRequest';
import type { MyChartRequest } from '../core/myChartRequest';
import { fetchSessionCsrfToken } from '../core/csrf';
import { generateTotpCode } from './totp';
import { supportsPasskeyAndTotp, passkeyAndTotpUnsupported } from './customPortals';
import { logger } from '../../../shared/logger';
import type { MyChartErrorCode } from '../../../shared/errorCodes';

export interface SetupTotpResult {
  secret: string | null;
  /** Prose for the user; reworded whenever it reads badly. Never branch on it. */
  error?: string;
  /**
   * The stable cause, on every failure this function detects. Absent only on
   * success — or when the session was dead, which arrives as a throw instead
   * (see the note on `setupTotp`).
   */
  code?: MyChartErrorCode;
}

// Deliberately status-only: the headers carry Set-Cookie and the bodies of
// these endpoints carry the TOTP secret, so neither is safe to log.
function logUnexpectedResponse(label: string, resp: Response) {
  logger.debug(`  ${label} unexpected status: ${resp.status}`);
}

/**
 * `code` is not optional here even though it is on the result: a failure
 * without one is what made `setupTotp`'s caller read the prose and guess.
 */
function fail(code: MyChartErrorCode, error: string): SetupTotpResult {
  return { secret: null, error, code };
}

/** What MyChart answered with, and nothing of what it said — these bodies carry the TOTP secret. */
function failedWithStatus(label: string, resp: Response, consequence: string): SetupTotpResult {
  logUnexpectedResponse(label, resp);
  return fail('MYCHART_HTTP_ERROR', `MyChart answered ${label} with HTTP ${resp.status}. ${consequence}`);
}

/**
 * Set up TOTP authenticator app on a MyChart account.
 *
 * Flow (discovered via Playwright on a MyChart instance):
 * 1. POST /api/secondary-validation/GetTwoFactorInfo — check current 2FA settings
 * 2. POST /api/secondary-validation/VerifyPasswordAndUpdateContact — verify password
 * 3. POST /api/secondary-validation/TotpQrCode — get QR code data with secret
 * 4. POST /api/secondary-validation/VerifyCode — verify setup with generated code
 * 5. POST /api/secondary-validation/UpdateTwoFactorTotpOptInStatus — finalize opt-in
 *
 * Returns the TOTP secret if setup succeeds, or a null secret with a `code`
 * saying why — a caller that tells the patient what went wrong must read the
 * code, never the message beside it.
 *
 * One cause leaves by the other channel: an expired session that cannot be
 * renewed arrives as a thrown `SessionExpiredError` from
 * `makeAuthenticatedRequest`, carrying `MYCHART_SESSION_EXPIRED`. A caller
 * that only reads the result would miss it, so catch as well as check.
 */
export async function setupTotp(mychartRequest: MyChartRequest, password: string): Promise<SetupTotpResult> {
  if (!supportsPasskeyAndTotp(mychartRequest.hostname)) throw passkeyAndTotpUnsupported();

  // Get CSRF token for API requests
  const csrfToken = await fetchSessionCsrfToken(mychartRequest);
  if (!csrfToken) {
    logger.debug('  Could not get CSRF token.');
    return fail(
      'MYCHART_NO_VERIFICATION_TOKEN',
      'MyChart served no antiforgery token for this session, so authenticator setup could not start. ' +
        'The session may have expired or be held behind Terms & Conditions. Sign in again and retry.',
    );
  }

  const apiHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    '__RequestVerificationToken': csrfToken,
  };

  // Step 1: Check current 2FA settings
  logger.debug('  Checking current 2FA settings...');
  const twoFactorInfoResp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/secondary-validation/GetTwoFactorInfo',
    method: 'POST',
    headers: apiHeaders,
    body: '{}',
  });
  if (twoFactorInfoResp.status !== 200) {
    // Every status reads the same way: as the status it was. This module used
    // to call a 500 here proof that the instance has authenticator setup
    // switched off, and a 403 a session that may have expired — neither was
    // observed, and a 500 is the status for a server that broke, so calling it
    // a permanent verdict on the host told a caller never to retry something
    // that may well work next time. The hint below is prose, which a caller
    // shows and never branches on.
    return failedWithStatus(
      'GetTwoFactorInfo',
      twoFactorInfoResp,
      'The 2FA settings could not be read. If it keeps answering the same way, this instance may not ' +
        'offer authenticator-app setup; SMS and email codes still work.',
    );
  }
  const twoFactorInfo = await twoFactorInfoResp.json();
  logger.debug('  2FA info keys:', Object.keys(twoFactorInfo).join(', '));

  // Check if TOTP is already enabled
  if (twoFactorInfo.IsTotpEnabled || twoFactorInfo.isTotpEnabled) {
    logger.debug('  TOTP authenticator app is already enabled on this account.');
    logger.debug('  To get the secret, you need to disable and re-enable TOTP in MyChart settings.');
    return fail(
      'MYCHART_TOTP_ALREADY_ENABLED',
      'TOTP is already enabled on this MyChart account. To re-configure, disable it in MyChart settings first.',
    );
  }

  // Step 2: Verify password
  logger.debug('  Verifying password...');
  const verifyResp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/secondary-validation/VerifyPasswordAndUpdateContact',
    method: 'POST',
    headers: apiHeaders,
    body: JSON.stringify({ Password: password }),
  });
  if (verifyResp.status !== 200) {
    return failedWithStatus('VerifyPasswordAndUpdateContact', verifyResp, 'The password could not be verified.');
  }
  const verifyResult = await verifyResp.json();
  logger.debug('  VerifyPassword result. IsPasswordValid:', verifyResult.IsPasswordValid ?? verifyResult.isPasswordValid);

  if (verifyResult.IsPasswordValid === false || verifyResult.isPasswordValid === false) {
    logger.debug('  Password verification failed.');
    return fail('MYCHART_INVALID_LOGIN', 'Password verification failed. The saved password may be incorrect.');
  }
  logger.debug('  Password verified.');

  // Step 3: Get QR code / TOTP secret
  logger.debug('  Requesting TOTP setup...');
  const qrResp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/secondary-validation/TotpQrCode',
    method: 'POST',
    headers: apiHeaders,
    body: '{}',
  });
  if (qrResp.status !== 200) {
    return failedWithStatus('TotpQrCode', qrResp, 'No authenticator secret was issued.');
  }
  const qrResult = await qrResp.json();
  logger.debug('  TotpQrCode response keys:', Object.keys(qrResult).join(', '));

  // The secret key may be in various fields depending on the MyChart version
  const secret = qrResult.encodedSecretKey || qrResult.EncodedSecretKey || qrResult.SecretKey || qrResult.secretKey || qrResult.Secret || qrResult.secret || qrResult.ManualEntryKey || qrResult.manualEntryKey;

  if (!secret) {
    // Never log the response itself — this is the payload that carries the
    // shared secret. The key list above is what a new field name shows up in.
    logger.debug('  Could not extract TOTP secret from response (no recognized secret field).');
    return fail('MYCHART_NOT_IMPLEMENTED', 'Could not extract TOTP secret from server response.');
  }

  logger.debug('  Got TOTP secret (length:', secret.length, ')');

  // Step 4: Verify the setup by generating and submitting a TOTP code
  logger.debug('  Verifying TOTP setup...');
  const code = await generateTotpCode(secret);
  logger.debug('  Generated verification code.');

  const verifyTotpResp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/secondary-validation/VerifyCode',
    method: 'POST',
    headers: apiHeaders,
    body: JSON.stringify({ Code: code }),
  });
  const verifyTotpText = await verifyTotpResp.text();
  logger.debug('  VerifyCode response status:', verifyTotpResp.status, 'success:', verifyTotpText.includes('"Success":true'));

  if (verifyTotpResp.status !== 200) {
    logger.debug('  TOTP code verification failed.');
    return fail(
      'MYCHART_TOTP_REJECTED',
      `MyChart rejected the code generated from the new secret (HTTP ${verifyTotpResp.status}), so the ` +
        'authenticator was not enabled.',
    );
  }

  // Step 5: Finalize the opt-in
  logger.debug('  Finalizing TOTP opt-in...');
  const optInResp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/secondary-validation/UpdateTwoFactorTotpOptInStatus',
    method: 'POST',
    headers: apiHeaders,
    body: '{}',
  });
  logger.debug('  OptIn response status:', optInResp.status);

  if (optInResp.status !== 200) {
    return failedWithStatus('UpdateTwoFactorTotpOptInStatus', optInResp, 'The opt-in was not finalized.');
  }

  logger.debug('  TOTP setup complete! Authenticator app is now enabled.');
  return { secret };
}

/**
 * Disable TOTP authenticator app on a MyChart account.
 *
 * Flow:
 * 1. POST /api/secondary-validation/VerifyPasswordAndUpdateContact — verify password
 * 2. POST /api/secondary-validation/VerifyCode — verify with current TOTP code
 * 3. POST /api/secondary-validation/UpdateTwoFactorTotpOptInStatus — finalize opt-out
 */
export async function disableTotp(mychartRequest: MyChartRequest, password: string, totpSecret: string): Promise<boolean> {
  const csrfToken = await fetchSessionCsrfToken(mychartRequest);
  if (!csrfToken) {
    logger.debug('  Could not get CSRF token.');
    return false;
  }

  const apiHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    '__RequestVerificationToken': csrfToken,
  };

  // Step 1: Verify password
  logger.debug('  Verifying password...');
  const verifyResp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/secondary-validation/VerifyPasswordAndUpdateContact',
    method: 'POST',
    headers: apiHeaders,
    body: JSON.stringify({ Password: password }),
  });
  const verifyResult = await verifyResp.json();

  if (verifyResult.IsPasswordValid === false || verifyResult.isPasswordValid === false) {
    logger.debug('  Password verification failed.');
    return false;
  }
  logger.debug('  Password verified.');

  // Step 2: Verify with current TOTP code
  logger.debug('  Generating TOTP code for verification...');
  const code = await generateTotpCode(totpSecret);
  logger.debug('  Generated code.');

  const verifyCodeResp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/secondary-validation/VerifyCode',
    method: 'POST',
    headers: apiHeaders,
    body: JSON.stringify({ Code: code }),
  });

  if (verifyCodeResp.status !== 200) {
    logger.debug('  TOTP code verification failed (status:', verifyCodeResp.status, ')');
    return false;
  }

  // Step 3: Finalize opt-out
  logger.debug('  Disabling TOTP...');
  const optOutResp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/secondary-validation/UpdateTwoFactorTotpOptInStatus',
    method: 'POST',
    headers: apiHeaders,
    body: '{}',
  });
  logger.debug('  OptOut response status:', optOutResp.status);

  logger.debug('  TOTP disabled! Authenticator app has been removed.');
  return true;
}
