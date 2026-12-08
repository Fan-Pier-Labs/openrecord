// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * WebAuthn verification, the part a relying party actually has to compute.
 *
 * Registration hands us an attestation object; we keep the credential's public
 * key out of it, as a JWK. Login hands us an assertion; we check it the way the
 * spec (§7.2) says a relying party must, and the way a real Epic instance has
 * to in order for passkeys to mean anything: the client data is for a `get`,
 * it carries the challenge this server issued, it was collected at this
 * origin, the authenticator data names this RP, and the signature over
 * `authenticatorData || SHA-256(clientDataJSON)` checks out against the key
 * registered for the credential.
 *
 * CBOR decoding is `cbor-x`, which the repo already depends on — it is the
 * decoder `softwareAuthenticator.unit.test.ts` checks our own encoder against.
 * The checks themselves stay here rather than coming from a WebAuthn library:
 * this server exists to imitate one Epic instance, and what it accepts has to
 * track what Epic accepts, not a third party's reading of the spec. See
 * "Why not a WebAuthn library" in `fake-mychart/README.md`.
 */

import crypto from 'crypto';
import { Decoder } from 'cbor-x';

/**
 * `mapsAsObjects: false` is required, not a preference: COSE keys are keyed by
 * negative and positive integers (RFC 9052 §7), which a plain object would
 * stringify. `softwareAuthenticator.unit.test.ts` hit the same thing from the
 * other direction.
 */
const cbor = new Decoder({ mapsAsObjects: false });

/**
 * The first CBOR item in `buf`, or null when it isn't readable as one.
 *
 * `decodeMultiple` rather than `decode` because the COSE key inside
 * `authData` can be followed by authenticator extensions when the ED flag is
 * set, and `decode` rejects a buffer it hasn't consumed to the end
 * ("Data read, but end of buffer not reached").
 */
function decodeFirst(buf: Buffer): unknown {
  try {
    const items = cbor.decodeMultiple(buf) as unknown[] | undefined;
    return items && items.length > 0 ? items[0] : null;
  } catch {
    return null;
  }
}

// ─── Registration: lift the public key out of the attestation ───────

/**
 * The credential's public key from a registration's `attestationData`, as a
 * JWK serialized to JSON, or null when the attestation can't be read.
 *
 * `attestationData` is a CBOR map `{fmt, attStmt, authData}`; the key sits
 * inside `authData`, which is laid out as
 *
 *   rpIdHash (32) | flags (1) | signCount (4) | aaguid (16) |
 *   credIdLen (2) | credentialId (credIdLen) | credentialPublicKey (COSE)
 *
 * A JWK rather than the authenticator's own COSE bytes because extracting
 * those verbatim needs the decoder to report how many bytes the key occupied,
 * which `cbor-x` does not expose — and because the key is then what
 * `crypto.createPublicKey` wants at login, with no second decode. Nothing
 * depends on the stored form: it is internal state no endpoint returns.
 */
export function publicKeyJwkFromAttestation(attestationDataB64: string | undefined): string | null {
  if (!attestationDataB64) return null;
  const attestation = decodeFirst(Buffer.from(attestationDataB64, 'base64'));
  if (!(attestation instanceof Map)) return null;
  const authData: unknown = attestation.get('authData');
  if (!Buffer.isBuffer(authData)) return null;
  // 37 header bytes + 16 aaguid + 2 length prefix.
  if (authData.length < 55) return null;
  const credIdLen = authData.readUInt16BE(53);
  const keyStart = 55 + credIdLen;
  if (keyStart >= authData.length) return null;

  const cose = decodeFirst(authData.subarray(keyStart));
  if (!(cose instanceof Map)) return null;
  const jwk = jwkFromCose(cose as Map<number, unknown>);
  return jwk ? JSON.stringify(jwk) : null;
}

// ─── Login: verify the assertion ────────────────────────────────────

/**
 * Why an assertion was refused. Deliberately not surfaced to the client — see
 * the note in `src/handlers/auth.ts`, which answers every one of these with
 * the single failure page a replayed counter already gets, because no real
 * instance has been observed distinguishing them.
 */
export type AssertionFailure =
  | 'no-public-key'
  | 'incomplete-assertion'
  | 'client-data-unparseable'
  | 'wrong-type'
  | 'unknown-challenge'
  | 'wrong-origin'
  | 'wrong-rp-id'
  | 'bad-signature';

/** COSE key labels (RFC 9052 §7, RFC 9053 §2). */
const COSE_KTY = 1;
const COSE_ALG = 3;
const COSE_EC2_X = -2;
const COSE_EC2_Y = -3;
const COSE_RSA_N = -1;
const COSE_RSA_E = -2;

function base64url(buf: Buffer): string {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Standard base64 or base64url, padded or not, as one comparable form. */
function normalizeBase64(value: string): string {
  return value.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** A JWK, in the two shapes the algorithms below produce. */
type PublicJwk =
  | { kty: 'EC'; crv: 'P-256'; x: string; y: string }
  | { kty: 'RSA'; n: string; e: string };

/**
 * A decoded COSE key map as a JWK, or null when it isn't one of the algorithms
 * this server registers: ES256 (-7), which the software authenticator
 * produces, and RS256 (-257), which a browser authenticator may pick from the
 * same `pubKeyCredParams` list.
 */
function jwkFromCose(cose: Map<number, unknown>): PublicJwk | null {
  const kty = cose.get(COSE_KTY);
  const alg = cose.get(COSE_ALG);

  if (kty === 2 && alg === -7) {
    const x = cose.get(COSE_EC2_X);
    const y = cose.get(COSE_EC2_Y);
    if (!Buffer.isBuffer(x) || !Buffer.isBuffer(y)) return null;
    return { kty: 'EC', crv: 'P-256', x: base64url(x), y: base64url(y) };
  }

  if (kty === 3 && alg === -257) {
    const n = cose.get(COSE_RSA_N);
    const e = cose.get(COSE_RSA_E);
    if (!Buffer.isBuffer(n) || !Buffer.isBuffer(e)) return null;
    return { kty: 'RSA', n: base64url(n), e: base64url(e) };
  }

  return null;
}

/** The stored JWK as a Node key object, or null when it won't load as one. */
function publicKeyFromJwk(jwkJson: string): crypto.KeyObject | null {
  try {
    return crypto.createPublicKey({ key: JSON.parse(jwkJson) as PublicJwk, format: 'jwk' });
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
 * Check one assertion. Returns null when it verifies, otherwise why it didn't.
 *
 * `acceptChallenge` both answers whether this server issued the challenge and
 * spends it, so a challenge is good for exactly one assertion. It is consumed
 * before the origin, RP and signature checks, which means a refusal here
 * cannot be retried with the same challenge — the client has to ask for a new
 * one, which is what a real relying party forces too.
 */
export function verifyPasskeyAssertion(args: {
  assertion: SubmittedAssertion | undefined;
  /** The JWK stored at registration. Absent = nothing to check against. */
  publicKeyJwk: string | undefined;
  /** The origin this instance is reachable at, e.g. `http://localhost:4000`. */
  expectedOrigin: string;
  /** The RP id the credential was registered under — this instance's hostname. */
  expectedRpId: string;
  acceptChallenge: (challenge: string) => boolean;
}): AssertionFailure | null {
  const { assertion, publicKeyJwk, expectedOrigin, expectedRpId, acceptChallenge } = args;
  if (!publicKeyJwk) return 'no-public-key';
  if (!assertion?.clientDataJSON || !assertion.authenticatorData || !assertion.signature) {
    return 'incomplete-assertion';
  }

  const clientDataBytes = Buffer.from(assertion.clientDataJSON, 'base64');
  let clientData: { type?: unknown; challenge?: unknown; origin?: unknown };
  try {
    clientData = JSON.parse(clientDataBytes.toString('utf-8'));
  } catch {
    return 'client-data-unparseable';
  }

  if (clientData.type !== 'webauthn.get') return 'wrong-type';
  if (typeof clientData.challenge !== 'string') return 'unknown-challenge';
  if (!acceptChallenge(normalizeBase64(clientData.challenge))) return 'unknown-challenge';
  if (clientData.origin !== expectedOrigin) return 'wrong-origin';

  const authenticatorData = Buffer.from(assertion.authenticatorData, 'base64');
  if (authenticatorData.length < 37) return 'wrong-rp-id';
  const expectedRpIdHash = crypto.createHash('sha256').update(expectedRpId).digest();
  if (!authenticatorData.subarray(0, 32).equals(expectedRpIdHash)) return 'wrong-rp-id';

  const publicKey = publicKeyFromJwk(publicKeyJwk);
  if (!publicKey) return 'no-public-key';

  const signedData = Buffer.concat([
    authenticatorData,
    crypto.createHash('sha256').update(clientDataBytes).digest(),
  ]);
  const signature = Buffer.from(assertion.signature, 'base64');
  if (signature.length === 0) return 'bad-signature';

  let verified = false;
  try {
    verified = crypto.verify('sha256', signedData, publicKey, signature);
  } catch {
    // A malformed signature (truncated DER, say) throws rather than returning
    // false; either way the assertion is no good.
    return 'bad-signature';
  }
  return verified ? null : 'bad-signature';
}
