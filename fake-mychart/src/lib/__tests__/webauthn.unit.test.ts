// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Tests for fake-mychart's WebAuthn verification, against blobs a **real
 * authenticator** produced.
 *
 * Every attestation and assertion below was captured from Chromium's virtual
 * WebAuthn authenticator (`WebAuthn.addVirtualAuthenticator` over CDP, the
 * same one `tests/integration/ci/fake-mychart-passkey-ui.integration.test.ts`
 * drives) talking to a page on `http://localhost:41791`, with fixed
 * challenges. That matters: a fixture built by re-implementing the signing
 * side in this file would only prove the verifier agrees with a second copy of
 * its own assumptions. These prove it agrees with a browser.
 *
 * The other half of the contract — that the repo's own software authenticator
 * also produces assertions this verifier accepts — is exercised end to end in
 * `scrapers/myChart/__tests__/fake-mychart/credential-setup.integration.test.ts`.
 * It has to live there, because nothing under `fake-mychart/` may import from
 * outside it: the Docker build context is this directory alone.
 */

import { describe, it, expect } from 'bun:test'
import { coseKeyFromAttestation, parseSignCount, verifyPasskeyAssertion } from '../webauthn'

const ORIGIN = 'http://localhost:41791'
const RP_ID = 'localhost'
/** The challenge both captured assertions signed, as the server minted it (standard base64). */
const CHALLENGE = 'CwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCws='

/** ES256 (-7) — what the software authenticator produces and what a browser picks by default. */
const ES256 = {
  attestationData:
    'o2NmbXRkbm9uZWdhdHRTdG10oGhhdXRoRGF0YVikSZYN5YgOjGh0NBcPZHZgW4/krrmihjLHmVzzuoMdl2NFAAAAAQECAwQFBgcIAQIDBAUGBwgAIEmN8kneO1QIlL6myIfOew0KhmtUWUwRYhpZFrW/qekKpQECAyYgASFYIPJRraY2B1y9F7aGBX9mY/UsYMFzOFAKA37aj7svvf1JIlgg2l+c5wK8fSBKcSJfbb/iRUc4M8joWGC6CwXTplNJ5IE=',
  /** The `webauthn.create` client data from the same registration. */
  registrationClientDataJSON:
    'eyJ0eXBlIjoid2ViYXV0aG4uY3JlYXRlIiwiY2hhbGxlbmdlIjoiQndjSEJ3Y0hCd2NIQndjSEJ3Y0hCd2NIQndjSEJ3Y0hCd2NIQndjSEJ3YyIsIm9yaWdpbiI6Imh0dHA6Ly9sb2NhbGhvc3Q6NDE3OTEiLCJjcm9zc09yaWdpbiI6ZmFsc2V9',
  assertion: {
    clientDataJSON:
      'eyJ0eXBlIjoid2ViYXV0aG4uZ2V0IiwiY2hhbGxlbmdlIjoiQ3dzTEN3c0xDd3NMQ3dzTEN3c0xDd3NMQ3dzTEN3c0xDd3NMQ3dzTEN3cyIsIm9yaWdpbiI6Imh0dHA6Ly9sb2NhbGhvc3Q6NDE3OTEiLCJjcm9zc09yaWdpbiI6ZmFsc2V9',
    authenticatorData: 'SZYN5YgOjGh0NBcPZHZgW4/krrmihjLHmVzzuoMdl2MFAAAAAg==',
    signature:
      'MEQCIESoH4xX13zzN8xnALY6fA8mbaTXNiZZ7No1p1HgvdBVAiBhlO9LPrwe/liItDeA73M9dndEeozPFk2OFhzGu+jLfw==',
  },
}

/**
 * RS256 (-257). The fake advertises `-257` alongside `-7` in
 * `pubKeyCredParams`, exactly as a real instance does, so it has to accept a
 * credential an authenticator registered under it — otherwise registration
 * succeeds and every later sign-in silently fails.
 */
const RS256 = {
  attestationData:
    'o2NmbXRkbm9uZWdhdHRTdG10oGhhdXRoRGF0YVkBZ0mWDeWIDoxodDQXD2R2YFuP5K65ooYyx5lc87qDHZdjRQAAAAEBAgMEBQYHCAECAwQFBgcIACApIE98Tg516bB0bt4GiOzDF2dj9m4+FDxFwd7KO1KJAaQBAwM5AQAgWQEAo8b0Eot9t7BIzbdRjHuVCfscc3ALr42xMU2TzXPOH6BKQ++AY0LueRsmOVnhTudoLy8G81UVnHEq7aeW4BdUCBH37XXjMkwsXeOnGo2vXw/aUZgiZSKjND2om2bHYdkVU2t1WcIoKzujaRe0Z6qQvsF1y6PjZEXwi/TjnF3O+mtKJnl2QfsT/22RI+n43CAUuJ/qLG8hhvzGr5bqH8yeQQ72X5wpj2C2TO5E/RrAu36T4aMAAPynANykQcKV6iu18m0tM0aHNQvgd6BVmbmUwac+HNR9ZlSwz6DNDF+orf7dsNmBbxNKZsooy6Mn/0EDLpw7wKWx7s8JuNtK/FxcPyFDAQAB',
  assertion: {
    clientDataJSON:
      'eyJ0eXBlIjoid2ViYXV0aG4uZ2V0IiwiY2hhbGxlbmdlIjoiQ3dzTEN3c0xDd3NMQ3dzTEN3c0xDd3NMQ3dzTEN3c0xDd3NMQ3dzTEN3cyIsIm9yaWdpbiI6Imh0dHA6Ly9sb2NhbGhvc3Q6NDE3OTEiLCJjcm9zc09yaWdpbiI6ZmFsc2UsIm90aGVyX2tleXNfY2FuX2JlX2FkZGVkX2hlcmUiOiJkbyBub3QgY29tcGFyZSBjbGllbnREYXRhSlNPTiBhZ2FpbnN0IGEgdGVtcGxhdGUuIFNlZSBodHRwczovL2dvby5nbC95YWJQZXgifQ==',
    authenticatorData: 'SZYN5YgOjGh0NBcPZHZgW4/krrmihjLHmVzzuoMdl2MFAAAAAg==',
    signature:
      'XentuVBZ9RhO3TnekV9jdwh4Jkhv9Pl07QBdf2RPO0mJErDBhz22hPCu0v8oFovufXOwBAlUMuGetaWI+kVKU1i/G1q+PosJqws/gXzpSZOWDKvk2HNpFyrjU6+k12DuVifyLc2R8aLIqepsUwCLsHC8qEC1ybEOeLkcho+QfAUPpmVY7XN7RT65BECHsxWgQErYbIpj9IppWIHDdhX2L0429wSDybFmFRoUQiqjb6F8Tcv/3WID1lOy9fPiOmB54RgDqUT0Od3bl5osNlIdEi7jjG9jeso0pTO+WWagSxfQFjBWSvVsUvB4b3LbHJfYQh4c7OwE8MWIZ+JvEsj69Q==',
  },
}

/** Verify a captured assertion with the defaults, overriding one thing at a time. */
function verify(
  fixture: { attestationData: string; assertion: { clientDataJSON: string; authenticatorData: string; signature: string } },
  overrides: Partial<Parameters<typeof verifyPasskeyAssertion>[0]> = {},
) {
  return verifyPasskeyAssertion({
    assertion: fixture.assertion,
    coseKeyB64: coseKeyFromAttestation(fixture.attestationData) ?? undefined,
    expectedOrigin: ORIGIN,
    expectedRpId: RP_ID,
    acceptChallenge: () => true,
    ...overrides,
  })
}

describe('coseKeyFromAttestation', () => {
  it('lifts the public key out of a browser attestation object', () => {
    // The key is the tail of `authData`, past the 16-byte aaguid and the
    // 32-byte credential id; a wrong offset yields junk CBOR, not a short read.
    const key = coseKeyFromAttestation(ES256.attestationData)
    expect(key).toBe('pQECAyYgASFYIPJRraY2B1y9F7aGBX9mY/UsYMFzOFAKA37aj7svvf1JIlgg2l+c5wK8fSBKcSJfbb/iRUc4M8joWGC6CwXTplNJ5IE=')
  })

  it('lifts an RSA public key, which is 256 bytes of modulus longer', () => {
    const key = coseKeyFromAttestation(RS256.attestationData)
    expect(key).not.toBeNull()
    expect(Buffer.from(key!, 'base64').length).toBeGreaterThan(256)
  })

  it('returns null for an attestation it cannot read', () => {
    expect(coseKeyFromAttestation(undefined)).toBeNull()
    expect(coseKeyFromAttestation('')).toBeNull()
    expect(coseKeyFromAttestation('bm90IGNib3IgYXQgYWxs')).toBeNull()
    // Valid CBOR, but not an attestation object.
    expect(coseKeyFromAttestation(Buffer.from([0x01]).toString('base64'))).toBeNull()
    // The right shape, but authData is too short to hold a credential.
    expect(coseKeyFromAttestation(ES256.attestationData.slice(0, 40))).toBeNull()
  })
})

describe('parseSignCount', () => {
  it('reads the counter a real authenticator put at byte 33', () => {
    expect(parseSignCount(ES256.assertion.authenticatorData)).toBe(2)
  })

  it('returns null when there is no counter to read', () => {
    expect(parseSignCount(undefined)).toBeNull()
    expect(parseSignCount('')).toBeNull()
    // 36 bytes: rpIdHash + flags, one byte short of a counter.
    expect(parseSignCount(Buffer.alloc(36).toString('base64'))).toBeNull()
  })
})

describe('verifyPasskeyAssertion', () => {
  it('accepts a genuine ES256 assertion', () => {
    expect(verify(ES256)).toBeNull()
  })

  it('accepts a genuine RS256 assertion', () => {
    expect(verify(RS256)).toBeNull()
  })

  it('refuses an assertion whose signature has been tampered with', () => {
    const tampered = Buffer.from(ES256.assertion.signature, 'base64')
    tampered[tampered.length - 1] ^= 0xff
    expect(verify(ES256, {
      assertion: { ...ES256.assertion, signature: tampered.toString('base64') },
    })).toBe('bad-signature')
  })

  it('refuses an assertion with no signature at all', () => {
    expect(verify(ES256, { assertion: { ...ES256.assertion, signature: '' } }))
      .toBe('incomplete-assertion')
    const { signature: _dropped, ...noSignature } = ES256.assertion
    expect(verify(ES256, { assertion: noSignature })).toBe('incomplete-assertion')
    expect(verify(ES256, { assertion: undefined })).toBe('incomplete-assertion')
  })

  it('refuses a signature made by a different credential', () => {
    // Same client data, same authenticator data, wrong key — which is what a
    // stolen-and-resigned assertion looks like.
    expect(verify(ES256, {
      coseKeyB64: coseKeyFromAttestation(RS256.attestationData) ?? undefined,
    })).toBe('bad-signature')
  })

  it('refuses a challenge the server never issued', () => {
    expect(verify(ES256, { acceptChallenge: () => false })).toBe('unknown-challenge')
  })

  it('passes the challenge to be spent in the form the server minted it', () => {
    // The client data carries it base64url and unpadded; the server mints
    // standard base64. Whatever normalizing happens, the two must meet.
    const seen: string[] = []
    verify(ES256, { acceptChallenge: c => { seen.push(c); return true } })
    expect(seen.length).toBe(1)
    expect(Buffer.from(seen[0]!.replace(/-/g, '+').replace(/_/g, '/'), 'base64'))
      .toEqual(Buffer.from(CHALLENGE, 'base64'))
  })

  it('refuses client data collected at another origin', () => {
    expect(verify(ES256, { expectedOrigin: 'http://localhost:4000' })).toBe('wrong-origin')
    expect(verify(ES256, { expectedOrigin: 'https://mychart.example.org' })).toBe('wrong-origin')
  })

  it('refuses authenticator data naming a different relying party', () => {
    expect(verify(ES256, { expectedRpId: 'mychart.example.org' })).toBe('wrong-rp-id')
  })

  it('refuses a registration ceremony replayed as a login', () => {
    // `webauthn.create` client data, signed for the same credential.
    expect(verify(ES256, {
      assertion: { ...ES256.assertion, clientDataJSON: ES256.registrationClientDataJSON },
    })).toBe('wrong-type')
  })

  it('refuses client data that is not JSON', () => {
    expect(verify(ES256, {
      assertion: { ...ES256.assertion, clientDataJSON: Buffer.from('not json').toString('base64') },
    })).toBe('client-data-unparseable')
  })

  it('refuses a credential with no stored public key', () => {
    // A registration whose attestation could not be read leaves one of these:
    // there is nothing to check a signature against, so it can never sign in.
    expect(verify(ES256, { coseKeyB64: undefined })).toBe('no-public-key')
  })

  it('refuses a stored key in an algorithm it does not accept', () => {
    // Ed25519 (-8) is in no instance's `pubKeyCredParams`, so a key claiming
    // it was never registered here and nothing should verify against it.
    const ed25519Cose = Buffer.from('a40101032720062158203b6a27bcceb6a42d62a3a8d02a6f0d73653215771de243a63ac048a18b59da29', 'hex')
    expect(verify(ES256, { coseKeyB64: ed25519Cose.toString('base64') })).toBe('no-public-key')
  })
})
