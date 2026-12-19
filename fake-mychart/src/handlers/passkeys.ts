// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import crypto from 'crypto';
import * as homer from '@/data/homer';
import { state } from '@/lib/state';
import { publicKeyFromAttestation } from '@/lib/webauthn';
import { getCreatePasskeyAnswer } from '@/lib/passkeyRegistration';
import { json } from './respond';
import { currentUser } from './records';
import type { ExactRoutes } from './types';

/**
 * One stored passkey as MyChart reports it. The entry also carries the
 * credential's COSE public key, which login verifies assertions against and
 * which no real instance has ever been seen returning, so it is stripped here
 * — this is the only place passkey entries become JSON.
 */
function publicPasskey(pk: { publicKey: string | null }) {
  const { publicKey: _publicKey, ...rest } = pk;
  return rest;
}

/** Passkey management, per user. The login-time challenge lives in `auth.ts`. */
export const passkeysPost: ExactRoutes = {
  'api/passkey-management/loadpasskeyinfo': ({ request }) => {
    const u = currentUser(request);
    return json({
      passkeys: (u?.passkeys ?? []).map(publicPasskey),
      lastAuthentication: undefined,
    });
  },

  'api/passkey-management/generatecreaterequest': ({ request }) => {
    const challenge = crypto.randomBytes(32).toString('base64');
    const u = currentUser(request);
    return json({
      success: true,
      data: {
        ...homer.passkeyCreationOptions,
        challenge,
        // Use logged-in user's identity in the WebAuthn user handle so the
        // resulting credential is bound to them.
        user: u
          ? {
              id: Buffer.from(`${u.username}-user-id`).toString('base64'),
              name: u.username,
              displayName: u.displayName,
            }
          : homer.passkeyCreationOptions.user,
        excludeCredentials: (u?.passkeys ?? []).map(pk => ({ id: pk.rawId, type: 'public-key' })),
      },
    });
  },

  'api/passkey-management/createpasskey': async ({ request }) => {
    try {
      const body = await request.json();
      const u = currentUser(request);
      if (!u) return json({ success: false, errors: ['Not logged in'] }, 401);
      state.passkeyIdCounter++;
      const newPasskey = {
        rawId: body.rawId || crypto.randomBytes(32).toString('base64'),
        name: `Passkey ${state.passkeyIdCounter}`,
        // The attestation is what makes the credential usable: its
        // `authData` carries the COSE public key every later assertion is
        // verified against. An attestation we can't read registers a passkey
        // with no key, which is exactly what a real instance would have —
        // nothing to check a signature with, so no sign-in.
        publicKey: publicKeyFromAttestation(body.attestationData),
        createdOnDevice: 'Software Authenticator',
        creationInstant: new Date().toISOString(),
        lastUsedInstant: null,
        signCount: 0,
      };
      // A test can make the answer say nothing, and the passkey not be kept
      // (`src/lib/passkeyRegistration.ts`).
      const answer = getCreatePasskeyAnswer();
      if (answer !== 'silent-not-kept') u.passkeys.push(newPasskey);
      if (answer !== 'confirms') return json({});
      return json({ success: true, data: publicPasskey(newPasskey) });
    } catch {
      return json({ success: false, errors: ['Invalid request'] }, 400);
    }
  },

  'api/passkey-management/deletepasskey': async ({ request }) => {
    try {
      const body = await request.json();
      const u = currentUser(request);
      if (u) u.passkeys = u.passkeys.filter(pk => pk.rawId !== body.rawId);
      return json({ success: true });
    } catch {
      return json({ success: false }, 400);
    }
  },

  // Every branch here was exercised against a real instance (1 account,
  // November 2025 release, 2026-12-07) — see `scrapers/myChart/auth/README.md`.
  // The field is `newName`, not `name`, and note that nothing answers non-200:
  //
  //   {rawId, newName}, found    200 {success:true, data:<the renamed entry>}
  //   rawId not on the account   200 {success:true}        — a silent no-op
  //   newName missing            200 {success:false, errors:['Missing required parameters']}
  //   newName over 50 chars      200 success, stored truncated to 50
  'api/passkey-management/renamepasskey': async ({ request }) => {
    try {
      const body = await request.json();
      const u = currentUser(request);
      // Observed for a missing `newName`; a missing `rawId` is the same rule,
      // and the real message is plural about it.
      if (!body.rawId || !body.newName) {
        return json({ success: false, errors: ['Missing required parameters'] });
      }
      const pk = u?.passkeys.find(p => p.rawId === body.rawId);
      // Not an error on a real instance: it reports success and changes
      // nothing, so a caller cannot tell a rename from a no-op by the envelope.
      if (!pk) return json({ success: true });
      // 50 is the real server's own cap, deliberately not imported from the
      // scraper's PASSKEY_NAME_MAX_LENGTH: this server stands in for MyChart,
      // so a client-side constant must never be what decides its behaviour.
      pk.name = String(body.newName).slice(0, 50);
      return json({ success: true, data: publicPasskey(pk) });
    } catch {
      return json({ success: false }, 400);
    }
  },
};
