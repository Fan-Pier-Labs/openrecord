// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Unit tests for setupTotp / disableTotp.
 *
 * These cover the branches fake-mychart can't reach: it only ever serves one
 * CSRF-token format and one TotpQrCode field name, while the scraper exists
 * precisely because real instances differ on both. The end-to-end happy path
 * is covered separately by
 * `scrapers/myChart/__tests__/fake-mychart/credential-setup.test.ts` and
 * `tests/integration/ci/cli-passkey.integration.test.ts`.
 */

import { describe, it, expect, beforeEach, afterAll, setSystemTime } from 'bun:test'
import { setupTotp, disableTotp } from '../setupTotp'
import { generateTotpCode } from '../totp'
import { setLogSink, resetLogSink } from '../../../../shared/logger'
import { myChartErrorCode } from '../../../../shared/errorCodes'
import { SessionExpiredError } from '../../core/makeAuthenticatedRequest'
import {
  createMockRequest,
  jsonResponse,
  htmlResponse,
  pageWithCsrfToken,
  SIGNED_OUT_LOGIN_PAGE,
  type RouteHandler,
} from './mockMyChartRequest'

const CSRF = 'csrf-token-for-tests'
const PASSWORD = 'donuts123'
const SECRET = 'JBSWY3DPEHPK3PXP'

/**
 * The instant every test in this file runs at.
 *
 * TOTP codes change every 30 seconds, and the scraper derives its code from
 * the clock. Freezing it means the code the scraper submitted and the code
 * this file re-derives are from the same step by construction — so the check
 * below is exact equality rather than the "try the neighbouring steps too"
 * fudge it used to need to survive straddling a boundary.
 *
 * Deliberately mid-step (:15, not :00 or :30) so nothing here sits on the edge
 * of a step even if the scraper's own reading drifts by a few hundred ms.
 */
const FROZEN_CLOCK = new Date('2026-03-01T12:00:15.000Z')

// Log output from the module under test, captured so tests can assert on what
// it does and doesn't emit. Reset before each test.
let logged: string[] = []

beforeEach(() => {
  setSystemTime(FROZEN_CLOCK)
  logged = []
  setLogSink((_level, args) => {
    logged.push(args.map(a => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '))
  })
})

afterAll(() => {
  setSystemTime()
  resetLogSink()
})

/** Is `code` the TOTP for `secret` at the frozen instant above? */
async function isValidTotp(secret: string, code: string): Promise<boolean> {
  return (await generateTotpCode(secret, FROZEN_CLOCK.getTime())) === code
}

/** The five endpoints of a successful setup, all responding happily. */
function happyRoutes(overrides: Record<string, RouteHandler> = {}): Record<string, RouteHandler> {
  return {
    '/Home/CSRFToken': () => jsonResponse({ Token: CSRF }),
    '/api/secondary-validation/GetTwoFactorInfo': () => jsonResponse({ IsTotpEnabled: false }),
    '/api/secondary-validation/VerifyPasswordAndUpdateContact': () =>
      jsonResponse({ IsPasswordValid: true }),
    '/api/secondary-validation/TotpQrCode': () => jsonResponse({ encodedSecretKey: SECRET }),
    '/api/secondary-validation/VerifyCode': () => jsonResponse({ Success: true }),
    '/api/secondary-validation/UpdateTwoFactorTotpOptInStatus': () => jsonResponse({ Success: true }),
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// CSRF token resolution
// ---------------------------------------------------------------------------

describe('setupTotp — CSRF token resolution', () => {
  // Each shape below was observed on a real instance; the scraper has a branch
  // per shape and none of them are reachable through fake-mychart.
  const shapes: Array<[string, () => Response]> = [
    ['JSON { Token }', () => jsonResponse({ Token: CSRF })],
    ['JSON { token }', () => jsonResponse({ token: CSRF })],
    ['JSON { RequestVerificationToken }', () => jsonResponse({ RequestVerificationToken: CSRF })],
    ['JSON { requestVerificationToken }', () => jsonResponse({ requestVerificationToken: CSRF })],
    ['bare string body', () => new Response(CSRF, { status: 200 })],
    ['HTML hidden input', () => htmlResponse(pageWithCsrfToken(CSRF))],
  ]

  for (const [label, handler] of shapes) {
    it(`accepts a token delivered as ${label}`, async () => {
      const { req, callTo } = createMockRequest(happyRoutes({ '/Home/CSRFToken': handler }))
      const result = await setupTotp(req, PASSWORD)

      expect(result.error).toBeUndefined()
      expect(result.secret).toBe(SECRET)
      // Whatever shape it arrived in, it must go back out as a header.
      expect(callTo('/api/secondary-validation/GetTwoFactorInfo').headers['__RequestVerificationToken'])
        .toBe(CSRF)
    })
  }

  it('falls back to the /Home page when the token endpoint returns an empty body', async () => {
    // Denver Health serves an empty 200 here.
    const { req, callsTo, callTo } = createMockRequest(
      happyRoutes({
        '/Home/CSRFToken': () => new Response('', { status: 200 }),
        '/Home': () => htmlResponse(pageWithCsrfToken(CSRF)),
      }),
    )

    const result = await setupTotp(req, PASSWORD)

    expect(result.secret).toBe(SECRET)
    expect(callsTo('/Home').length).toBe(1)
    expect(callTo('/api/secondary-validation/GetTwoFactorInfo').headers['__RequestVerificationToken'])
      .toBe(CSRF)
  })

  it('fails when neither the token endpoint nor /Home yields a token', async () => {
    const { req, calls } = createMockRequest(
      happyRoutes({
        '/Home/CSRFToken': () => new Response('', { status: 200 }),
        '/Home': () => htmlResponse('<html><body>no token here</body></html>'),
      }),
    )

    const result = await setupTotp(req, PASSWORD)

    expect(result.secret).toBeNull()
    // The code, not the prose, is what a caller branches on: this is a session
    // failure and must not read as an instance that lacks the feature.
    expect(result.code).toBe('MYCHART_NO_VERIFICATION_TOKEN')
    // No 2FA endpoint should have been touched without a token.
    expect(calls.some(c => c.path.includes('secondary-validation'))).toBe(false)
  })

  it('fails without falling back when the session has bounced to Terms & Conditions', async () => {
    // A T&C page contains no usable token, and /Home would just bounce again.
    const { req, callsTo } = createMockRequest(
      happyRoutes({
        '/Home/CSRFToken': () => htmlResponse('<html><body><h1>Terms and Conditions</h1></body></html>'),
      }),
    )

    const result = await setupTotp(req, PASSWORD)

    expect(result.secret).toBeNull()
    expect(result.code).toBe('MYCHART_NO_VERIFICATION_TOKEN')
    expect(callsTo('/Home').length).toBe(0)
  })

  it('sends a cache-busting query so a proxy cannot serve a stale token', async () => {
    const { req, callTo } = createMockRequest(happyRoutes())
    await setupTotp(req, PASSWORD)
    expect(callTo('/Home/CSRFToken').url).toContain('noCache=')
  })
})

// ---------------------------------------------------------------------------
// setupTotp — happy path
// ---------------------------------------------------------------------------

describe('setupTotp — successful setup', () => {
  it('returns the secret and walks the five endpoints in order', async () => {
    const { req, calls } = createMockRequest(happyRoutes())

    const result = await setupTotp(req, PASSWORD)

    expect(result).toEqual({ secret: SECRET })
    expect(calls.map(c => c.path)).toEqual([
      '/MyChart/Home/CSRFToken',
      '/MyChart/api/secondary-validation/GetTwoFactorInfo',
      '/MyChart/api/secondary-validation/VerifyPasswordAndUpdateContact',
      '/MyChart/api/secondary-validation/TotpQrCode',
      '/MyChart/api/secondary-validation/VerifyCode',
      '/MyChart/api/secondary-validation/UpdateTwoFactorTotpOptInStatus',
    ])
  })

  it('submits a code that actually validates against the returned secret', async () => {
    // The whole point of the VerifyCode step: prove the client derived a real
    // code from the secret the server just issued.
    const { req, callTo } = createMockRequest(happyRoutes())

    await setupTotp(req, PASSWORD)

    const code = callTo('/api/secondary-validation/VerifyCode').json<{ Code: string }>().Code
    expect(code).toMatch(/^\d{6}$/)
    expect(await isValidTotp(SECRET, code)).toBe(true)
  })

  it('POSTs the password under the field name MyChart expects', async () => {
    const { req, callTo } = createMockRequest(happyRoutes())
    await setupTotp(req, PASSWORD)
    expect(callTo('/api/secondary-validation/VerifyPasswordAndUpdateContact').json<{ Password: string }>())
      .toEqual({ Password: PASSWORD })
  })

  it('sends the CSRF header and a JSON content type on every API call', async () => {
    const { req, calls } = createMockRequest(happyRoutes())
    await setupTotp(req, PASSWORD)

    const apiCalls = calls.filter(c => c.path.includes('secondary-validation'))
    expect(apiCalls.length).toBe(5)
    for (const call of apiCalls) {
      expect(call.method).toBe('POST')
      expect(call.headers['__RequestVerificationToken']).toBe(CSRF)
      expect(call.headers['Content-Type']).toBe('application/json')
    }
  })

  // Instances disagree on what the secret field is called. Each name below has
  // its own `||` arm in the scraper, so each needs its own case.
  const secretFields = [
    'encodedSecretKey',
    'EncodedSecretKey',
    'SecretKey',
    'secretKey',
    'Secret',
    'secret',
    'ManualEntryKey',
    'manualEntryKey',
  ]

  for (const field of secretFields) {
    it(`extracts the secret from a "${field}" field`, async () => {
      const { req } = createMockRequest(
        happyRoutes({ '/api/secondary-validation/TotpQrCode': () => jsonResponse({ [field]: SECRET }) }),
      )
      const result = await setupTotp(req, PASSWORD)
      expect(result.secret).toBe(SECRET)
    })
  }
})

// ---------------------------------------------------------------------------
// setupTotp — failure paths
// ---------------------------------------------------------------------------

describe('setupTotp — failure paths', () => {
  it('lets a dead session through as a throw, not as a coded result', async () => {
    // Every failure setupTotp detects itself comes back as a null secret with
    // a `code`. An expired session is the exception: makeAuthenticatedRequest
    // throws for one it cannot renew and this flow does not catch it, so it
    // leaves by the other channel. A caller reading only `result.code` would
    // miss it, which is why both the docblock and docs/error-codes.md say so.
    const { req } = createMockRequest({ '*': () => htmlResponse(SIGNED_OUT_LOGIN_PAGE) })

    const thrown = await setupTotp(req, PASSWORD).then(() => null, (err: unknown) => err)

    expect(thrown).toBeInstanceOf(SessionExpiredError)
    expect(myChartErrorCode(thrown)).toBe('MYCHART_SESSION_EXPIRED')
  })

  it('reports a 500 from GetTwoFactorInfo as the status, not as a verdict on the host', async () => {
    // This used to be read as proof the authenticator feature is switched off,
    // which made it `MYCHART_CREDENTIAL_SETUP_UNSUPPORTED` — a code documented
    // as never worth retrying. No instance was ever recorded doing it, and a
    // 500 is the status for a server that broke, so it stays retryable and the
    // feature-is-off reading lives in the prose instead.
    const { req } = createMockRequest(
      happyRoutes({ '/api/secondary-validation/GetTwoFactorInfo': () => jsonResponse({}, 500) }),
    )

    const result = await setupTotp(req, PASSWORD)

    expect(result.secret).toBeNull()
    expect(result.code).toBe('MYCHART_HTTP_ERROR')
    expect(result.error).toContain('HTTP 500')
    expect(result.error).toContain('may not offer authenticator-app setup')
    expect(result.error).not.toContain('session may have expired')
  })

  it('reports any other GetTwoFactorInfo error as the status it was, not as a guess', async () => {
    // It used to call a 403 a possible expired session. The status is all this
    // answer carries, so the status is all it says.
    const { req } = createMockRequest(
      happyRoutes({ '/api/secondary-validation/GetTwoFactorInfo': () => jsonResponse({}, 403) }),
    )

    const result = await setupTotp(req, PASSWORD)

    expect(result.code).toBe('MYCHART_HTTP_ERROR')
    expect(result.error).toContain('HTTP 403')
    expect(result.error).not.toContain('session may have expired')
  })

  for (const field of ['IsTotpEnabled', 'isTotpEnabled']) {
    it(`stops before touching the password when ${field} is already true`, async () => {
      const { req, callsTo } = createMockRequest(
        happyRoutes({
          '/api/secondary-validation/GetTwoFactorInfo': () => jsonResponse({ [field]: true }),
        }),
      )

      const result = await setupTotp(req, PASSWORD)

      expect(result.secret).toBeNull()
      expect(result.code).toBe('MYCHART_TOTP_ALREADY_ENABLED')
      expect(result.error).toContain('already enabled')
      // Re-running setup on an enabled account would silently issue a second
      // secret; the guard has to fire before the password is sent anywhere.
      expect(callsTo('/api/secondary-validation/VerifyPasswordAndUpdateContact').length).toBe(0)
    })
  }

  it('fails when password verification returns a non-200', async () => {
    const { req, callsTo } = createMockRequest(
      happyRoutes({
        '/api/secondary-validation/VerifyPasswordAndUpdateContact': () => jsonResponse({}, 401),
      }),
    )

    const result = await setupTotp(req, PASSWORD)

    expect(result.secret).toBeNull()
    expect(result.code).toBe('MYCHART_HTTP_ERROR')
    expect(result.error).toContain('HTTP 401')
    expect(callsTo('/api/secondary-validation/TotpQrCode').length).toBe(0)
  })

  for (const field of ['IsPasswordValid', 'isPasswordValid']) {
    it(`fails when the server answers 200 with ${field}: false`, async () => {
      const { req, callsTo } = createMockRequest(
        happyRoutes({
          '/api/secondary-validation/VerifyPasswordAndUpdateContact': () =>
            jsonResponse({ [field]: false }),
        }),
      )

      const result = await setupTotp(req, PASSWORD)

      expect(result.secret).toBeNull()
      expect(result.code).toBe('MYCHART_INVALID_LOGIN')
      expect(result.error).toContain('saved password may be incorrect')
      expect(callsTo('/api/secondary-validation/TotpQrCode').length).toBe(0)
    })
  }

  it('fails when the QR-code endpoint errors', async () => {
    const { req } = createMockRequest(
      happyRoutes({ '/api/secondary-validation/TotpQrCode': () => jsonResponse({}, 500) }),
    )

    const result = await setupTotp(req, PASSWORD)

    expect(result.secret).toBeNull()
    expect(result.code).toBe('MYCHART_HTTP_ERROR')
    expect(result.error).toContain('HTTP 500')
  })

  it('fails when the QR-code response carries no recognizable secret field', async () => {
    const { req, callsTo } = createMockRequest(
      happyRoutes({
        '/api/secondary-validation/TotpQrCode': () => jsonResponse({ qrCodeImage: 'data:image/png;base64,...' }),
      }),
    )

    const result = await setupTotp(req, PASSWORD)

    expect(result.secret).toBeNull()
    expect(result.code).toBe('MYCHART_NOT_IMPLEMENTED')
    expect(result.error).toContain('Could not extract TOTP secret')
    expect(callsTo('/api/secondary-validation/VerifyCode').length).toBe(0)
  })

  it('fails when the generated code is rejected', async () => {
    const { req, callsTo } = createMockRequest(
      happyRoutes({ '/api/secondary-validation/VerifyCode': () => jsonResponse({ Success: false }, 400) }),
    )

    const result = await setupTotp(req, PASSWORD)

    expect(result.secret).toBeNull()
    expect(result.code).toBe('MYCHART_TOTP_REJECTED')
    // Never opt in on the back of a rejected code.
    expect(callsTo('/api/secondary-validation/UpdateTwoFactorTotpOptInStatus').length).toBe(0)
  })

  it('fails — rather than returning a secret 2FA never accepted — when opt-in errors', async () => {
    // Returning the secret here would leave the caller storing a secret the
    // account will not actually accept at login.
    const { req } = createMockRequest(
      happyRoutes({
        '/api/secondary-validation/UpdateTwoFactorTotpOptInStatus': () => jsonResponse({}, 500),
      }),
    )

    const result = await setupTotp(req, PASSWORD)

    expect(result.secret).toBeNull()
    expect(result.code).toBe('MYCHART_HTTP_ERROR')
    expect(result.error).toContain('opt-in was not finalized')
  })

  it('carries a code on every failure, so no caller has to read the prose', async () => {
    // The contract the capability layer relies on: a null secret always comes
    // with a cause. One uncoded failure and `setup_totp` is back to guessing.
    const breakages: Array<[string, RouteHandler]> = [
      ['/Home/CSRFToken', () => new Response('', { status: 200 })],
      ['/api/secondary-validation/GetTwoFactorInfo', () => jsonResponse({}, 500)],
      ['/api/secondary-validation/VerifyPasswordAndUpdateContact', () => jsonResponse({ IsPasswordValid: false })],
      ['/api/secondary-validation/TotpQrCode', () => jsonResponse({ qrCodeImage: 'x' })],
      ['/api/secondary-validation/VerifyCode', () => jsonResponse({ Success: false }, 400)],
      ['/api/secondary-validation/UpdateTwoFactorTotpOptInStatus', () => jsonResponse({}, 500)],
    ]
    for (const [path, handler] of breakages) {
      const routes = happyRoutes({ [path]: handler })
      // The CSRF case must not fall back to a /Home page that has a token.
      if (path === '/Home/CSRFToken') routes['/Home'] = () => htmlResponse('<html><body>no token</body></html>')
      const { req } = createMockRequest(routes)

      const result = await setupTotp(req, PASSWORD)

      expect(result.secret).toBeNull()
      expect(result.code).toBeTruthy()
    }
  })
})

// ---------------------------------------------------------------------------
// Secret handling in logs
// ---------------------------------------------------------------------------

describe('setupTotp — what reaches the log sink', () => {
  it('never logs the TOTP secret or the password', async () => {
    const { req } = createMockRequest(happyRoutes())

    const result = await setupTotp(req, PASSWORD)
    expect(result.secret).toBe(SECRET)

    const output = logged.join('\n')
    expect(output).not.toContain(SECRET)
    expect(output).not.toContain(PASSWORD)
    // It may report the length — that's the diagnostic it keeps instead.
    expect(output).toContain(String(SECRET.length))
  })

  it('never logs the secret on the failure paths either', async () => {
    // The error branches dump response bodies wholesale, so a server that
    // echoes the secret back in an error must not end up in the log.
    const { req } = createMockRequest(
      happyRoutes({
        '/api/secondary-validation/TotpQrCode': () => jsonResponse({ encodedSecretKey: SECRET }),
        '/api/secondary-validation/VerifyCode': () => jsonResponse({ Success: false }, 400),
      }),
    )

    await setupTotp(req, PASSWORD)

    expect(logged.join('\n')).not.toContain(SECRET)
  })
})

// ---------------------------------------------------------------------------
// disableTotp
// ---------------------------------------------------------------------------

describe('disableTotp', () => {
  function disableRoutes(overrides: Record<string, RouteHandler> = {}): Record<string, RouteHandler> {
    return {
      '/Home/CSRFToken': () => jsonResponse({ Token: CSRF }),
      '/api/secondary-validation/VerifyPasswordAndUpdateContact': () =>
        jsonResponse({ IsPasswordValid: true }),
      '/api/secondary-validation/VerifyCode': () => jsonResponse({ Success: true }),
      '/api/secondary-validation/UpdateTwoFactorTotpOptInStatus': () => jsonResponse({ Success: true }),
      ...overrides,
    }
  }

  it('verifies password, proves possession of the secret, then opts out', async () => {
    const { req, calls, callTo } = createMockRequest(disableRoutes())

    expect(await disableTotp(req, PASSWORD, SECRET)).toBe(true)

    expect(calls.map(c => c.path)).toEqual([
      '/MyChart/Home/CSRFToken',
      '/MyChart/api/secondary-validation/VerifyPasswordAndUpdateContact',
      '/MyChart/api/secondary-validation/VerifyCode',
      '/MyChart/api/secondary-validation/UpdateTwoFactorTotpOptInStatus',
    ])

    const code = callTo('/api/secondary-validation/VerifyCode').json<{ Code: string }>().Code
    expect(await isValidTotp(SECRET, code)).toBe(true)
  })

  it('returns false without touching 2FA when there is no CSRF token', async () => {
    const { req, calls } = createMockRequest(
      disableRoutes({
        '/Home/CSRFToken': () => new Response('', { status: 200 }),
        '/Home': () => htmlResponse('<html><body>nothing</body></html>'),
      }),
    )

    expect(await disableTotp(req, PASSWORD, SECRET)).toBe(false)
    expect(calls.some(c => c.path.includes('secondary-validation'))).toBe(false)
  })

  it('returns false and leaves TOTP enabled when the password is wrong', async () => {
    const { req, callsTo } = createMockRequest(
      disableRoutes({
        '/api/secondary-validation/VerifyPasswordAndUpdateContact': () =>
          jsonResponse({ IsPasswordValid: false }),
      }),
    )

    expect(await disableTotp(req, PASSWORD, SECRET)).toBe(false)
    expect(callsTo('/api/secondary-validation/UpdateTwoFactorTotpOptInStatus').length).toBe(0)
  })

  it('returns false and does not opt out when the code is rejected', async () => {
    const { req, callsTo } = createMockRequest(
      disableRoutes({ '/api/secondary-validation/VerifyCode': () => jsonResponse({ Success: false }, 400) }),
    )

    expect(await disableTotp(req, PASSWORD, SECRET)).toBe(false)
    expect(callsTo('/api/secondary-validation/UpdateTwoFactorTotpOptInStatus').length).toBe(0)
  })

  it('never logs the secret or the password', async () => {
    const { req } = createMockRequest(disableRoutes())
    await disableTotp(req, PASSWORD, SECRET)

    const output = logged.join('\n')
    expect(output).not.toContain(SECRET)
    expect(output).not.toContain(PASSWORD)
  })
})
