// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * End-to-end tests for the credential-setup scrapers against a live
 * fake-mychart: setupTotp / disableTotp and setupPasskey / listPasskeys /
 * deletePasskey.
 *
 * These call the scraper functions directly, so a break shows up here rather
 * than as a confusing CLI-output assertion. `tests/integration/ci/cli-passkey.integration.test.ts`
 * covers the same ground one layer up, through the built CLI binary.
 *
 * The TOTP half is a real cryptographic round trip: fake-mychart mints a fresh
 * secret, and its VerifyCode endpoint rejects any code that isn't a valid TOTP
 * for it. A scraper that fabricated a six-digit code would fail here.
 *
 * Requires fake-mychart running on FAKE_MYCHART_HOST (default localhost:4000).
 *
 * Run with: bun run test:integration
 */

import { describe, it, expect, beforeEach, afterAll } from 'bun:test'
import { myChartUserPassLogin } from '../../auth/login'
import { MyChartRequest } from '../../core/myChartRequest'
import { setupTotp, disableTotp } from '../../auth/setupTotp'
import { setupPasskey, listPasskeys, deletePasskey, renamePasskey } from '../../auth/setupPasskey'
import { determineFirstPathPart, myChartPasskeyLogin } from '../../auth/login'
import { createAssertion, type PasskeyCredential } from '../../auth/softwareAuthenticator'
import { generateTotpCode } from '../../auth/totp'
import { resetFakeMyChart, setCreatePasskeyAnswer } from './mountMode'
import { myChartErrorCode } from '../../../../shared/errorCodes'

const HOST = process.env.FAKE_MYCHART_HOST ?? 'localhost:4000'
const USER = 'homer'
const PASS = 'donuts123'

async function login(): Promise<MyChartRequest> {
  const result = await myChartUserPassLogin({
    hostname: HOST,
    user: USER,
    pass: PASS,
    protocol: 'http',
  })
  if (result.state !== 'logged_in') {
    throw new Error(`login failed: ${result.state} ${result.error ?? ''}`)
  }
  return result.mychartRequest
}

/** Ask the server directly whether TOTP is on, bypassing the scraper. */
async function serverSaysTotpEnabled(req: MyChartRequest): Promise<boolean> {
  const resp = await req.makeRequest({
    path: '/api/secondary-validation/GetTwoFactorInfo',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', '__RequestVerificationToken': 'tok-test' },
    body: '{}',
  })
  const info = await resp.json() as { IsTotpEnabled?: boolean }
  return info.IsTotpEnabled ?? false
}

// Every test starts from the seed state; TOTP opt-in and registered passkeys
// both persist in the server's memory otherwise.
beforeEach(async () => { await resetFakeMyChart(HOST) })
afterAll(async () => { await resetFakeMyChart(HOST) })

// ---------------------------------------------------------------------------
// TOTP
// ---------------------------------------------------------------------------

describe('setupTotp against fake-mychart', () => {
  it('enables TOTP and returns a secret that generates working codes', async () => {
    const req = await login()
    expect(await serverSaysTotpEnabled(req)).toBe(false)

    const result = await setupTotp(req, PASS)

    expect(result.error).toBeUndefined()
    expect(result.secret).toBeTruthy()
    expect(await serverSaysTotpEnabled(req)).toBe(true)

    // The server only opted in because the code the scraper derived from this
    // secret verified. Prove the secret is usable again afterwards.
    const code = await generateTotpCode(result.secret!)
    expect(code).toMatch(/^\d{6}$/)
    const verify = await req.makeRequest({
      path: '/api/secondary-validation/VerifyCode',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', '__RequestVerificationToken': 'tok-test' },
      body: JSON.stringify({ Code: code }),
    })
    expect(verify.status).toBe(200)
  }, 30_000)

  it('is rejected when the code does not match the issued secret', async () => {
    // Guards the guard: if fake-mychart ever went back to waving through any
    // six digits, the round trip above would stop proving anything.
    const req = await login()
    await req.makeRequest({
      path: '/api/secondary-validation/TotpQrCode',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', '__RequestVerificationToken': 'tok-test' },
      body: '{}',
    })

    const verify = await req.makeRequest({
      path: '/api/secondary-validation/VerifyCode',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', '__RequestVerificationToken': 'tok-test' },
      body: JSON.stringify({ Code: '000000' }),
    })
    expect(verify.status).not.toBe(200)
  }, 30_000)

  it('issues a different secret on each setup', async () => {
    const first = await setupTotp(await login(), PASS)
    await resetFakeMyChart(HOST)
    const second = await setupTotp(await login(), PASS)

    expect(first.secret).toBeTruthy()
    expect(second.secret).toBeTruthy()
    expect(first.secret).not.toBe(second.secret)
  }, 30_000)

  it('refuses to set up TOTP twice on the same account', async () => {
    const req = await login()
    expect((await setupTotp(req, PASS)).secret).toBeTruthy()

    const second = await setupTotp(req, PASS)

    expect(second.secret).toBeNull()
    expect(second.error).toContain('already enabled')
    // The first secret must still be the live one.
    expect(await serverSaysTotpEnabled(req)).toBe(true)
  }, 30_000)

  it('fails on a wrong password without enabling TOTP', async () => {
    const req = await login()

    const result = await setupTotp(req, 'not-the-password')

    expect(result.secret).toBeNull()
    expect(result.error).toBeTruthy()
    expect(await serverSaysTotpEnabled(req)).toBe(false)
  }, 30_000)

  it('round-trips: setup then disable leaves the account as it started', async () => {
    const req = await login()

    const { secret } = await setupTotp(req, PASS)
    expect(await serverSaysTotpEnabled(req)).toBe(true)

    expect(await disableTotp(req, PASS, secret!)).toBe(true)
    expect(await serverSaysTotpEnabled(req)).toBe(false)
  }, 30_000)

  it('does not disable TOTP when given the wrong secret', async () => {
    const req = await login()
    await setupTotp(req, PASS)

    // A valid Base32 secret, just not this account's.
    const disabled = await disableTotp(req, PASS, 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ')

    expect(disabled).toBe(false)
    expect(await serverSaysTotpEnabled(req)).toBe(true)
  }, 30_000)

  it('does not disable TOTP when given the wrong password', async () => {
    const req = await login()
    const { secret } = await setupTotp(req, PASS)

    expect(await disableTotp(req, 'not-the-password', secret!)).toBe(false)
    expect(await serverSaysTotpEnabled(req)).toBe(true)
  }, 30_000)
})

// ---------------------------------------------------------------------------
// Passkeys
// ---------------------------------------------------------------------------

describe('setupPasskey against fake-mychart', () => {
  it('registers a passkey that then appears in the account list', async () => {
    const req = await login()
    expect(await listPasskeys(req)).toEqual([])

    const credential = await setupPasskey(req)

    expect(credential).not.toBeNull()
    expect(credential.credentialId.length).toBeGreaterThan(0)
    // fake-mychart sends an empty rp.id, so the authenticator derives it from
    // the origin — hostname only, no port, per the WebAuthn spec.
    expect(credential.rpId).toBe(new URL(`http://${HOST}`).hostname)
    expect(credential.signCount).toBe(0)

    const passkeys = await listPasskeys(req) as Array<{ rawId: string }>
    expect(passkeys.length).toBe(1)
    // The server must have stored the same credential id the scraper kept.
    expect(passkeys[0]!.rawId).toBe(credential.credentialId)
    // It also stored the credential's public key, to verify assertions
    // against — but no real instance hands that back, so it must not be here.
    expect(Object.keys(passkeys[0]!)).not.toContain('publicKey')
  }, 30_000)

  it('registers under the name it was given, and the account list keeps it', async () => {
    // The point of the name: the patient opening MyChart's security settings
    // can tell this credential from the ones they added themselves.
    const req = await login()

    const credential = await setupPasskey(req, 'OpenRecord on the test rig')

    const passkeys = await listPasskeys(req) as Array<{ rawId: string; name: string }>
    expect(passkeys.length).toBe(1)
    expect(passkeys[0]!.rawId).toBe(credential.credentialId)
    expect(passkeys[0]!.name).toBe('OpenRecord on the test rig')
  }, 30_000)

  it('leaves MyChart\'s own default name when none is given', async () => {
    const req = await login()

    await setupPasskey(req)

    const passkeys = await listPasskeys(req) as Array<{ name: string }>
    // Registration carries no name field, so MyChart names it from the
    // `indexForDefaultName` the attestation was submitted with.
    expect(passkeys[0]!.name).toMatch(/^Passkey \d+$/)
  }, 30_000)

  it('renames a passkey that is already registered', async () => {
    const req = await login()
    const credential = await setupPasskey(req)

    expect(await renamePasskey(req, credential.credentialId, 'Renamed afterwards')).toBe(true)

    const passkeys = await listPasskeys(req) as Array<{ name: string }>
    expect(passkeys[0]!.name).toBe('Renamed afterwards')
  }, 30_000)

  it('truncates a name past 50 characters, the way the server does', async () => {
    const req = await login()
    const credential = await setupPasskey(req)

    // Observed on a real instance: 96 characters went in, 200 came back, and
    // the stored name was the first 50. Nothing rejects it, so a caller that
    // ignores PASSKEY_NAME_MAX_LENGTH silently gets a clipped label.
    expect(await renamePasskey(req, credential.credentialId, 'x'.repeat(96))).toBe(true)

    const passkeys = await listPasskeys(req) as Array<{ name: string }>
    expect(passkeys[0]!.name).toBe('x'.repeat(50))
  }, 30_000)

  it('reports success for a rawId the account does not have, and changes nothing', async () => {
    // Real MyChart answers 200 {success:true} to this, so `renamePasskey`
    // returning true is not evidence that anything was renamed.
    const req = await login()
    const credential = await setupPasskey(req, 'Left alone')

    expect(await renamePasskey(req, 'bm90LWEtcmVhbC1yYXctaWQ=', 'Should not apply')).toBe(true)

    const passkeys = await listPasskeys(req) as Array<{ rawId: string; name: string }>
    expect(passkeys.length).toBe(1)
    expect(passkeys[0]!.rawId).toBe(credential.credentialId)
    expect(passkeys[0]!.name).toBe('Left alone')
  }, 30_000)

  it('produces a credential that can actually log in', async () => {
    // The real acceptance test for registration: the server verifies the
    // assertion signature against the public key it stored during setup.
    const credential = await setupPasskey(await login())
    expect(credential).not.toBeNull()

    const result = await myChartPasskeyLogin({
      hostname: HOST,
      credential,
      protocol: 'http',
    })

    expect(result.state).toBe('logged_in')
  }, 30_000)

  it('reads the list back when CreatePasskey answers with no sign it worked, and returns a passkey MyChart kept', async () => {
    await setCreatePasskeyAnswer(HOST, 'silent')
    const credential = await setupPasskey(await login())

    // Kept, and it signs in: the read-back found it rather than discarding it.
    const listed = await listPasskeys(await login()) as Array<{ rawId: string }>
    expect(listed.map(p => p.rawId)).toContain(credential.credentialId)
    const result = await myChartPasskeyLogin({ hostname: HOST, credential, protocol: 'http' })
    expect(result.state).toBe('logged_in')
  }, 30_000)

  it('throws MYCHART_WRITE_NOT_CONFIRMED when CreatePasskey answers with no sign it worked and MyChart kept nothing', async () => {
    await setCreatePasskeyAnswer(HOST, 'silent-not-kept')
    const req = await login()

    const err = await setupPasskey(req).then(() => null, (e: unknown) => e)
    expect(myChartErrorCode(err)).toBe('MYCHART_WRITE_NOT_CONFIRMED')
    expect(await listPasskeys(req)).toEqual([])
  }, 30_000)

  it('registers a second passkey alongside the first', async () => {
    const req = await login()

    const first = await setupPasskey(req)
    const second = await setupPasskey(req)

    expect(first).not.toBeNull()
    expect(second).not.toBeNull()
    expect(second.credentialId).not.toBe(first.credentialId)

    const passkeys = await listPasskeys(req) as Array<{ rawId: string; name: string }>
    expect(passkeys.length).toBe(2)
    expect(passkeys.map(p => p.rawId).sort())
      .toEqual([first.credentialId, second.credentialId].sort())
  }, 30_000)

  it('deletes a passkey and leaves the others in place', async () => {
    const req = await login()
    const keep = await setupPasskey(req)
    const remove = await setupPasskey(req)

    expect(await deletePasskey(req, remove.credentialId)).toBe(true)

    const passkeys = await listPasskeys(req) as Array<{ rawId: string }>
    expect(passkeys.map(p => p.rawId)).toEqual([keep.credentialId])
  }, 30_000)

  it('reports an empty list for an account with no passkeys', async () => {
    // Distinct from null, which means the request itself failed.
    expect(await listPasskeys(await login())).toEqual([])
  }, 30_000)
})

// ---------------------------------------------------------------------------
// Passkey login: what the server does with an assertion it should refuse
// ---------------------------------------------------------------------------

const ORIGIN = `http://${HOST}`

/** A session that has not logged in — the state passkey sign-in starts from. */
async function anonymousRequest(): Promise<MyChartRequest> {
  const req = new MyChartRequest(HOST, { protocol: 'http' })
  if (!(await determineFirstPathPart(req))) throw new Error('could not find the fake-mychart mount')
  return req
}

/** A challenge the server has actually issued, as the login page asks for one. */
async function freshChallenge(req: MyChartRequest): Promise<string> {
  const resp = await req.makeRequest({
    path: '/Authentication/Login/GetPasskeyGetParams?force=true&noCache=' + Math.random(),
    method: 'POST',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
  })
  const body = await resp.json() as { PasskeyGetParams?: { Challenge?: string } }
  const challenge = body.PasskeyGetParams?.Challenge
  if (!challenge) throw new Error('GetPasskeyGetParams returned no challenge')
  return challenge
}

/**
 * Post one assertion to DoLogin the way `myChartPasskeyLogin` does, and say
 * whether it got in. Built here rather than going through the login scraper
 * because the point is to send assertions a correct client never would.
 */
async function submitAssertion(req: MyChartRequest, credentials: unknown): Promise<'logged_in' | 'refused'> {
  const res = await req.makeRequest({
    path: '/Authentication/Login/DoLogin',
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'LoginInfo=' + encodeURIComponent(JSON.stringify({ Type: 'PasskeyLogin', Credentials: credentials })),
  })
  const body = (await res.text()).toLowerCase()
  if (body.includes('md_home_index')) return 'logged_in'
  if (body.includes('login failed')) return 'refused'
  throw new Error(`DoLogin answered neither success nor failure (HTTP ${res.status})`)
}

/** An assertion over a challenge the server issued, signed by the real authenticator. */
async function goodAssertion(req: MyChartRequest, credential: PasskeyCredential) {
  return createAssertion(credential, await freshChallenge(req), ORIGIN)
}

describe('passkey login refuses an assertion that does not verify', () => {
  // All four refusals answer the same page a replayed signature counter does,
  // because what a real instance answers for a bad assertion has never been
  // observed — see the note in `fake-mychart/src/handlers/auth.ts`. So each
  // test also lands a good assertion afterwards: that is what shows the
  // refusal came from the tampering and not from a credential the server had
  // already written off.
  it('refuses a tampered signature, and still accepts a sound one', async () => {
    const credential = await setupPasskey(await login())
    const req = await anonymousRequest()

    const assertion = await goodAssertion(req, credential)
    const signature = Buffer.from(assertion.authenticatorAssertion.signature, 'base64')
    const last = signature.length - 1
    signature[last] = signature[last]! ^ 0xff
    expect(await submitAssertion(req, {
      ...assertion,
      authenticatorAssertion: { ...assertion.authenticatorAssertion, signature: signature.toString('base64') },
    })).toBe('refused')

    expect(await submitAssertion(req, await goodAssertion(req, credential))).toBe('logged_in')
  }, 30_000)

  it('refuses an assertion over a challenge it never issued', async () => {
    const credential = await setupPasskey(await login())
    const req = await anonymousRequest()

    // Signed correctly, by the right key, over 32 bytes of the client's own
    // choosing. Without a challenge check this is indistinguishable from a
    // real sign-in, which is exactly the hole.
    const invented = Buffer.alloc(32, 0x5a).toString('base64')
    expect(await submitAssertion(req, createAssertion(credential, invented, ORIGIN))).toBe('refused')

    expect(await submitAssertion(req, await goodAssertion(req, credential))).toBe('logged_in')
  }, 30_000)

  it('refuses an assertion with no signature at all', async () => {
    const credential = await setupPasskey(await login())
    const req = await anonymousRequest()

    const assertion = await goodAssertion(req, credential)
    expect(await submitAssertion(req, {
      ...assertion,
      authenticatorAssertion: { ...assertion.authenticatorAssertion, signature: '' },
    })).toBe('refused')

    expect(await submitAssertion(req, await goodAssertion(req, credential))).toBe('logged_in')
  }, 30_000)

  it('refuses a second assertion over a challenge already spent', async () => {
    // A challenge is good for one sign-in, so a captured assertion cannot be
    // replayed even with its counter bumped past the stored one.
    const credential = await setupPasskey(await login())
    const req = await anonymousRequest()

    const challenge = await freshChallenge(req)
    expect(await submitAssertion(req, createAssertion(credential, challenge, ORIGIN))).toBe('logged_in')
    expect(await submitAssertion(req, createAssertion(credential, challenge, ORIGIN))).toBe('refused')
  }, 30_000)
})
