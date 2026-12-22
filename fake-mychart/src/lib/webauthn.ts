// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * WebAuthn verification for passkey sign-in, done by `@simplewebauthn/server`.
 *
 * Registration hands us an attestation object; we keep the credential's COSE
 * public key out of it. Login hands us an assertion; the library checks it the
 * way the spec (§7.2) says a relying party must: the client data is for a
 * `get`, it carries a challenge this server issued, it was collected at this
 * origin, the authenticator data names this RP, and the signature checks out
 * against the registered key.
 *
 * The one rule left to the caller is the signature counter: `src/handlers/auth.ts`
 * applies it the way Epic does, so the library's own counter check is switched
 * off here (see `counter: 0` below).
 */

import { verifyAuthenticationResponse } from '@simplewebauthn/server';
import {
  COSEALG,
  cose,
  decodeAttestationObject,
  decodeCredentialPublicKey,
  isoBase64URL,
  parseAuthenticatorData,
} from '@simplewebauthn/server/helpers';

/** The algorithms `GenerateCreateRequest` advertises in `pubKeyCredParams`, as a real instance does. */
const REGISTERED_ALGS: number[] = [COSEALG.ES256, COSEALG.RS256];

/**
 * The credential's COSE public key from a registration's `attestationData`, as
 * base64, or null when the attestation can't be read or uses an algorithm this
 * server never offered. Nothing depends on the stored form: it is internal
 * state no endpoint returns.
 */
export function publicKeyFromAttestation(attestationDataB64: string | undefined): string | null {
  if (!attestationDataB64) return null;
  try {
    const attestation = decodeAttestationObject(isoBase64URL.toBuffer(attestationDataB64, 'base64'));
    const { credentialPublicKey } = parseAuthenticatorData(attestation.get('authData'));
    if (!credentialPublicKey) return null;
    const alg = decodeCredentialPublicKey(credentialPublicKey).get(cose.COSEKEYS.alg);
    if (alg === undefined || !REGISTERED_ALGS.includes(alg)) return null;
    return isoBase64URL.fromBuffer(credentialPublicKey, 'base64');
  } catch {
    return null;
  }
}

/** The WebAuthn signature counter, at byte 33 of `authenticatorData`. */
export function parseSignCount(authenticatorDataB64: string | undefined): number | null {
  if (!authenticatorDataB64) return null;
  try {
    const buf = Buffer.from(authenticatorDataB64, 'base64');
    if (buf.length < 37) return null;
    return buf.readUInt32BE(33);
  } catch {
    return null;
  }
}

/** What `DoLogin` receives inside `LoginInfo.Credentials.authenticatorAssertion`. */
export type SubmittedAssertion = {
  clientDataJSON?: string;
  authenticatorData?: string;
  signature?: string;
};

/**
 * Check one assertion. Resolves to null when it verifies, otherwise to why it
 * didn't — the reason is for tests and logs only; `src/handlers/auth.ts`
 * answers every refusal with the same failure page.
 *
 * `acceptChallenge` both answers whether this server issued the challenge and
 * spends it, so a challenge is good for exactly one assertion.
 */
export async function verifyPasskeyAssertion(args: {
  assertion: SubmittedAssertion | undefined;
  /** The COSE key stored at registration, base64. Absent = nothing to check against. */
  publicKey: string | undefined;
  /** The origin this instance is reachable at, e.g. `http://localhost:4000`. */
  expectedOrigin: string;
  /** The RP id the credential was registered under — this instance's hostname. */
  expectedRpId: string;
  acceptChallenge: (challenge: string) => boolean;
}): Promise<string | null> {
  const { assertion, publicKey, expectedOrigin, expectedRpId, acceptChallenge } = args;
  if (!publicKey) return 'no public key stored for this credential';
  if (!assertion?.clientDataJSON || !assertion.authenticatorData || !assertion.signature) {
    return 'incomplete assertion';
  }

  // MyChart posts standard base64; the library takes base64url.
  const b64url = (value: string) => isoBase64URL.fromBuffer(isoBase64URL.toBuffer(value, 'base64'));
  // The caller has already found the credential by rawId, so the id is only a placeholder.
  const id = 'credential';
  try {
    const { verified } = await verifyAuthenticationResponse({
      response: {
        id,
        rawId: id,
        type: 'public-key',
        clientExtensionResults: {},
        response: {
          clientDataJSON: b64url(assertion.clientDataJSON),
          authenticatorData: b64url(assertion.authenticatorData),
          signature: b64url(assertion.signature),
        },
      },
      expectedChallenge: acceptChallenge,
      expectedOrigin,
      expectedRPID: expectedRpId,
      // A stored counter of 0 turns off the library's counter rule; auth.ts applies Epic's.
      credential: { id, publicKey: isoBase64URL.toBuffer(publicKey, 'base64'), counter: 0 },
      requireUserVerification: false,
    });
    return verified ? null : 'bad signature';
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}
