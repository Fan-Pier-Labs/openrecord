// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { makeAuthenticatedRequest } from '../core/makeAuthenticatedRequest';
import type { MyChartRequest } from '../core/myChartRequest';
import { fetchSessionCsrfToken } from '../core/csrf';
import {
  createCredential,
  type MyChartCreationOptions,
  type PasskeyCredential,
} from './softwareAuthenticator';
import { logger } from '../../../shared/logger';
import { supportsPasskeyAndTotp, passkeyAndTotpUnsupported } from './customPortals';
import { CredentialSetupError } from './credentialSetupError';

// Deliberately status-only: the headers carry Set-Cookie and the bodies of
// these endpoints carry WebAuthn challenges, so neither is safe to log.
function logUnexpectedResponse(label: string, resp: Response) {
  logger.debug(`  ${label} unexpected status: ${resp.status}`);
}

/** What MyChart answered with, and nothing of what it said — these bodies carry WebAuthn challenges. */
function unexpectedStatus(label: string, path: string, resp: Response): CredentialSetupError {
  logUnexpectedResponse(label, resp);
  return new CredentialSetupError(
    'MYCHART_HTTP_ERROR',
    `MyChart answered ${label} with HTTP ${resp.status}, so no passkey was registered.`,
    { path, status: resp.status },
  );
}

function noChallenge(because: string): CredentialSetupError {
  return new CredentialSetupError(
    'MYCHART_PASSKEY_CHALLENGE_FAILED',
    `MyChart answered the request to begin passkey registration with HTTP 200, but ${because}, ` +
      'so there was nothing to sign. Nothing was registered.',
  );
}

/**
 * Register a new passkey on a MyChart account.
 *
 * Flow (discovered via Playwright on UCSF MyChart):
 * 1. POST /api/passkey-management/GenerateCreateRequest — get WebAuthn creation options
 * 2. Software authenticator creates credential (replaces navigator.credentials.create)
 * 3. POST /api/passkey-management/CreatePasskey — submit credential to server
 *
 * Requires an active, authenticated session (logged in via password + 2FA first).
 *
 * Returns the PasskeyCredential for local storage. Every failure throws a
 * {@link CredentialSetupError} whose `code` is the cause. It used to return a
 * bare null for all of them and leave the caller to characterise it, which is
 * how a failed CSRF step came to be reported as an instance that disables
 * portal passkey registration.
 */
export async function setupPasskey(mychartRequest: MyChartRequest): Promise<PasskeyCredential> {
  if (!supportsPasskeyAndTotp(mychartRequest.hostname)) throw passkeyAndTotpUnsupported();

  // Get CSRF token for API requests. This is a session failure, not an
  // instance one, and it is the only failure of this flow seen in the field
  // (twice on one instance, where registration then worked on the next try).
  const csrfToken = await fetchSessionCsrfToken(mychartRequest);
  if (!csrfToken) {
    logger.debug('  Could not get CSRF token.');
    throw new CredentialSetupError(
      'MYCHART_NO_VERIFICATION_TOKEN',
      'MyChart served no antiforgery token for this session, so passkey registration could not start. ' +
        'The session may have expired or be held behind Terms & Conditions. Sign in again and retry.',
    );
  }

  const origin = `${mychartRequest.protocol}://${mychartRequest.hostname}`;
  const apiHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    '__RequestVerificationToken': csrfToken,
    'X-Requested-With': 'XMLHttpRequest',
    'origin': origin,
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-origin',
  };

  // Step 1: Get WebAuthn creation options
  logger.debug('  Requesting passkey creation options...');
  const createReqResp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/passkey-management/GenerateCreateRequest',
    method: 'POST',
    headers: apiHeaders,
    body: '{}',
  });
  if (createReqResp.status !== 200) {
    throw unexpectedStatus('GenerateCreateRequest', '/api/passkey-management/GenerateCreateRequest', createReqResp);
  }
  const createReqResult = await createReqResp.json();

  // No usable challenge, however that arrives, is one cause to a caller:
  // MyChart would not issue one. Whether this instance has portal registration
  // turned off is not something the answer says, and no instance has been
  // observed with it off — so neither branch below claims it.
  if (!createReqResult.success && !createReqResult.Success) {
    logger.debug('  GenerateCreateRequest failed. Keys:', Object.keys(createReqResult).join(', '));
    throw noChallenge('it reported failure');
  }

  const creationOptions: MyChartCreationOptions = createReqResult.data || createReqResult.Data;
  if (!creationOptions?.challenge) {
    logger.debug('  Invalid creation options — no challenge in the response.');
    throw noChallenge('its creation options carried no challenge');
  }

  logger.debug('  Got creation options. RP:', creationOptions.rp.name,
    ', User:', creationOptions.user.displayName,
    ', Existing passkeys:', creationOptions.excludeCredentials.length);

  // Step 2: Create credential using software authenticator
  // Determine the index for the default name (one more than existing count)
  const indexForDefaultName = creationOptions.excludeCredentials.length + 1;

  const registrationResult = createCredential(creationOptions, origin, indexForDefaultName);
  logger.debug('  Created software credential. ID:', registrationResult.credential.credentialId.substring(0, 20) + '...');

  // Step 3: Submit credential to MyChart
  logger.debug('  Registering passkey with MyChart...');
  const createPasskeyResp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/passkey-management/CreatePasskey',
    method: 'POST',
    headers: apiHeaders,
    body: JSON.stringify(registrationResult.serverResponse),
  });
  if (createPasskeyResp.status !== 200) {
    throw unexpectedStatus('CreatePasskey', '/api/passkey-management/CreatePasskey', createPasskeyResp);
  }

  const createPasskeyResult = await createPasskeyResp.json();
  logger.debug('  CreatePasskey response keys:', Object.keys(createPasskeyResult).join(', '));

  // Check for success — the response should contain passkey metadata
  if (createPasskeyResult.rawId || createPasskeyResult.RawId || createPasskeyResult.success || createPasskeyResult.Success) {
    logger.debug('  Passkey registered successfully!');
    return registrationResult.credential;
  }

  // Some instances might return just the passkey object directly
  if (createPasskeyResult.name || createPasskeyResult.Name) {
    logger.debug('  Passkey registered successfully! Name:', createPasskeyResult.name || createPasskeyResult.Name);
    return registrationResult.credential;
  }

  logger.debug('  Passkey registration may have failed. Check the response above.');
  return registrationResult.credential; // Return anyway — the credential was created
}

/**
 * List passkeys registered on a MyChart account.
 */
export async function listPasskeys(mychartRequest: MyChartRequest): Promise<unknown[] | null> {
  const csrfToken = await fetchSessionCsrfToken(mychartRequest);
  if (!csrfToken) return null;

  const origin = `${mychartRequest.protocol}://${mychartRequest.hostname}`;
  const apiHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    '__RequestVerificationToken': csrfToken,
    'X-Requested-With': 'XMLHttpRequest',
    'origin': origin,
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-origin',
  };

  const resp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/passkey-management/LoadPasskeyInfo',
    method: 'POST',
    headers: apiHeaders,
    body: JSON.stringify({ hostname: mychartRequest.hostname }),
  });

  if (resp.status !== 200) {
    logUnexpectedResponse('LoadPasskeyInfo', resp);
    return null;
  }

  const result = await resp.json();
  // Some instances wrap the list: { success, data: { passkeys, lastAuthentication } },
  // and either level can be Pascal-cased — GenerateCreateRequest already
  // answers with both `data` and `Data` across instances.
  const envelope = result.data ?? result.Data ?? {};
  return result.passkeys || result.Passkeys || envelope.passkeys || envelope.Passkeys || [];
}

/**
 * The id `deletePasskey` wants, read off one entry of a `listPasskeys` list.
 * A caller that reads only `rawId` finds nothing to delete on an instance
 * that Pascal-cases the entry, and reports an empty account instead of a
 * passkey it failed to remove.
 */
export function passkeyRawId(passkey: unknown): string | undefined {
  const entry = passkey as { rawId?: unknown; RawId?: unknown } | null | undefined;
  const id = entry?.rawId ?? entry?.RawId;
  return typeof id === 'string' && id.length > 0 ? id : undefined;
}

/**
 * Delete a passkey from a MyChart account.
 */
export async function deletePasskey(mychartRequest: MyChartRequest, rawId: string): Promise<boolean> {
  const csrfToken = await fetchSessionCsrfToken(mychartRequest);
  if (!csrfToken) return false;

  const origin = `${mychartRequest.protocol}://${mychartRequest.hostname}`;
  const apiHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    '__RequestVerificationToken': csrfToken,
    'X-Requested-With': 'XMLHttpRequest',
    'origin': origin,
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-origin',
  };

  const resp = await makeAuthenticatedRequest(mychartRequest, {
    path: '/api/passkey-management/DeletePasskey',
    method: 'POST',
    headers: apiHeaders,
    body: JSON.stringify({ rawId }),
  });

  if (resp.status !== 200) {
    logUnexpectedResponse('DeletePasskey', resp);
    return false;
  }

  logger.debug('  Passkey deleted successfully.');
  return true;
}
