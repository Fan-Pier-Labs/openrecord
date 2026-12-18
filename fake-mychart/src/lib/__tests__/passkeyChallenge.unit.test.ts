// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The login challenges `GetPasskeyGetParams` hands out. Each is good for one
 * assertion, which is what stops a captured assertion being replayed and what
 * makes "signed something this server never issued" a refusal rather than a
 * silent pass.
 */

import { describe, it, expect, beforeEach } from 'bun:test'
import { consumeLoginChallenge, issueLoginChallenge, resetPasskeyChallenges } from '../passkeyChallenge'

beforeEach(() => { resetPasskeyChallenges() })

describe('issueLoginChallenge', () => {
  it('mints a fresh 32-byte challenge every time', () => {
    const a = issueLoginChallenge()
    const b = issueLoginChallenge()
    expect(a).not.toBe(b)
    // Standard base64, the encoding MyChart sends it in.
    expect(Buffer.from(a, 'base64').length).toBe(32)
  })
})

describe('consumeLoginChallenge', () => {
  it('accepts a challenge this server issued', () => {
    expect(consumeLoginChallenge(issueLoginChallenge())).toBe(true)
  })

  it('accepts it in the base64url form client data carries it in', () => {
    // The browser re-encodes the challenge base64url and drops the padding
    // before putting it in clientDataJSON, so the two spellings have to meet.
    const challenge = issueLoginChallenge()
    const asClientDataCarriesIt = challenge.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    expect(consumeLoginChallenge(asClientDataCarriesIt)).toBe(true)
  })

  it('refuses the same challenge a second time', () => {
    const challenge = issueLoginChallenge()
    expect(consumeLoginChallenge(challenge)).toBe(true)
    expect(consumeLoginChallenge(challenge)).toBe(false)
  })

  it('refuses a challenge it never issued', () => {
    issueLoginChallenge()
    expect(consumeLoginChallenge(Buffer.alloc(32, 9).toString('base64'))).toBe(false)
    expect(consumeLoginChallenge('')).toBe(false)
  })

  it('keeps the other outstanding challenges when one is spent', () => {
    // Two sign-ins can be in flight at once; spending one must not strand the other.
    const first = issueLoginChallenge()
    const second = issueLoginChallenge()
    expect(consumeLoginChallenge(first)).toBe(true)
    expect(consumeLoginChallenge(second)).toBe(true)
  })
})

describe('resetPasskeyChallenges', () => {
  it('forgets every outstanding challenge, as POST /reset must', () => {
    const challenge = issueLoginChallenge()
    resetPasskeyChallenges()
    expect(consumeLoginChallenge(challenge)).toBe(false)
  })
})
