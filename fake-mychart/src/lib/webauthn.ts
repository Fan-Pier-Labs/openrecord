// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * WebAuthn verification, the part a relying party actually has to compute.
 *
 * Registration hands us an attestation object; we keep the credential's COSE
 * public key out of it. Login hands us an assertion; we check it the way the
 * spec (§7.2) says a relying party must, and the way a real Epic instance has
 * to in order for passkeys to mean anything: the client data is for a `get`,
 * it carries the challenge this server issued, it was collected at this
 * origin, the authenticator data names this RP, and the signature over
 * `authenticatorData || SHA-256(clientDataJSON)` checks out against the key
 * registered for the credential.
 *
 * No WebAuthn library: Node's `crypto` verifies both algorithms we accept once
 * the COSE key is turned into a JWK, and the only decoding needed is enough
 * CBOR to walk an attestation object and a COSE key map.
 */

import crypto from 'crypto';

// ─── Minimal CBOR decoder ───────────────────────────────────────────
// Enough of RFC 8949 to read an attestation object and a COSE key: unsigned
// and negative integers, byte and text strings, arrays, maps, and the simple
// values an attestation statement can carry. Indefinite lengths, tags, floats
// and bignums never appear in either structure, so they're left out.

type CborValue = number | string | Buffer | CborValue[] | Map<number | string, CborValue> | boolean | null;

/** A decoded value and the offset just past it. */
type Decoded = { value: CborValue; end: number };

function readLength(buf: Buffer, pos: number): { length: number; next: number } {
  const additional = buf[pos]! & 0x1f;
  if (additional < 24) return { length: additional, next: pos + 1 };
  if (additional === 24) return { length: buf.readUInt8(pos + 1), next: pos + 2 };
  if (additional === 25) return { length: buf.readUInt16BE(pos + 1), next: pos + 3 };
  if (additional === 26) return { length: buf.readUInt32BE(pos + 1), next: pos + 5 };
  throw new Error(`unsupported CBOR additional info ${additional}`);
}

function decodeItem(buf: Buffer, pos: number): Decoded {
  if (pos >= buf.length) throw new Error('CBOR ended mid-item');
  const majorType = buf[pos]! >> 5;
  const { length, next } = readLength(buf, pos);

  switch (majorType) {
    case 0: // unsigned integer
      return { value: length, end: next };
    case 1: // negative integer: -1 - n
      return { value: -1 - length, end: next };
    case 2: { // byte string
      if (next + length > buf.length) throw new Error('CBOR byte string overruns');
      return { value: buf.subarray(next, next + length), end: next + length };
    }
    case 3: { // text string
      if (next + length > buf.length) throw new Error('CBOR text string overruns');
      return { value: buf.toString('utf-8', next, next + length), end: next + length };
    }
    case 4: { // array
      const items: CborValue[] = [];
      let at = next;
      for (let i = 0; i < length; i++) {
        const item = decodeItem(buf, at);
        items.push(item.value);
        at = item.end;
      }
      return { value: items, end: at };
    }
    case 5: { // map
      const entries = new Map<number | string, CborValue>();
      let at = next;
      for (let i = 0; i < length; i++) {
        const key = decodeItem(buf, at);
        const value = decodeItem(buf, key.end);
        if (typeof key.value !== 'number' && typeof key.value !== 'string') {
          throw new Error('CBOR map key is neither an integer nor a string');
        }
        entries.set(key.value, value.value);
        at = value.end;
      }
      return { value: entries, end: at };
    }
    case 7: { // simple values
      const additional = buf[pos]! & 0x1f;
      if (additional === 20) return { value: false, end: next };
      if (additional === 21) return { value: true, end: next };
      if (additional === 22) return { value: null, end: next };
      throw new Error(`unsupported CBOR simple value ${additional}`);
    }
    default:
      throw new Error(`unsupported CBOR major type ${majorType}`);
  }
}

/** Decode one CBOR item from the front of `buf`, ignoring anything after it. */
function cborDecodeFirst(buf: Buffer): Decoded {
  return decodeItem(buf, 0);
}

// ─── Registration: lift the public key out of the attestation ───────

/**
 * The COSE public key from a registration's `attestationData`, base64, or null
 * when the attestation can't be read.
 *
 * `attestationData` is a CBOR map `{fmt, attStmt, authData}`; the key sits
 * inside `authData`, which is laid out as
 *
 *   rpIdHash (32) | flags (1) | signCount (4) | aaguid (16) |
 *   credIdLen (2) | credentialId (credIdLen) | credentialPublicKey (COSE)
 *
 * The key is re-encoded from the decoded map rather than sliced to the end of
 * the buffer: with the ED flag set, authenticator extensions follow the key,
 * and a stored blob with extensions glued on would not round-trip.
 */
export function coseKeyFromAttestation(attestationDataB64: string | undefined): string | null {
  if (!attestationDataB64) return null;
  try {
    const attestation = cborDecodeFirst(Buffer.from(attestationDataB64, 'base64')).value;
    if (!(attestation instanceof Map)) return null;
    const authData = attestation.get('authData');
    if (!Buffer.isBuffer(authData)) return null;
    // 37 header bytes + 16 aaguid + 2 length prefix.
    if (authData.length < 55) return null;
    const credIdLen = authData.readUInt16BE(53);
    const keyStart = 55 + credIdLen;
    if (keyStart >= authData.length) return null;
    const rest = authData.subarray(keyStart);
    const { end } = cborDecodeFirst(rest);
    return rest.subarray(0, end).toString('base64');
  } catch {
    return null;
  }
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

/**
 * A COSE public key as a Node key object, or null when it isn't one of the
 * algorithms this server registers: ES256 (-7), which the software
 * authenticator produces, and RS256 (-257), which a browser authenticator may
 * pick from the same `pubKeyCredParams` list.
 */
function publicKeyFromCose(coseKeyB64: string): crypto.KeyObject | null {
  try {
    const cose = cborDecodeFirst(Buffer.from(coseKeyB64, 'base64')).value;
    if (!(cose instanceof Map)) return null;
    const kty = cose.get(COSE_KTY);
    const alg = cose.get(COSE_ALG);

    if (kty === 2 && alg === -7) {
      const x = cose.get(COSE_EC2_X);
      const y = cose.get(COSE_EC2_Y);
      if (!Buffer.isBuffer(x) || !Buffer.isBuffer(y)) return null;
      return crypto.createPublicKey({
        key: { kty: 'EC', crv: 'P-256', x: base64url(x), y: base64url(y) },
        format: 'jwk',
      });
    }

    if (kty === 3 && alg === -257) {
      const n = cose.get(COSE_RSA_N);
      const e = cose.get(COSE_RSA_E);
      if (!Buffer.isBuffer(n) || !Buffer.isBuffer(e)) return null;
      return crypto.createPublicKey({
        key: { kty: 'RSA', n: base64url(n), e: base64url(e) },
        format: 'jwk',
      });
    }

    return null;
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
  /** The COSE key stored at registration, base64. Absent = nothing to check against. */
  coseKeyB64: string | undefined;
  /** The origin this instance is reachable at, e.g. `http://localhost:4000`. */
  expectedOrigin: string;
  /** The RP id the credential was registered under — this instance's hostname. */
  expectedRpId: string;
  acceptChallenge: (challenge: string) => boolean;
}): AssertionFailure | null {
  const { assertion, coseKeyB64, expectedOrigin, expectedRpId, acceptChallenge } = args;
  if (!coseKeyB64) return 'no-public-key';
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

  const publicKey = publicKeyFromCose(coseKeyB64);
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
