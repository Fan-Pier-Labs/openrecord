// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Unit tests for setupPasskey / listPasskeys / deletePasskey.
 *
 * fake-mychart answers these endpoints in exactly one shape, so the casing
 * variants and every failure branch are only reachable from here. The
 * end-to-end happy path is covered by
 * `scrapers/myChart/__tests__/fake-mychart/credential-setup.test.ts` and
 * `tests/integration/ci/cli-passkey.integration.test.ts`.
 */

import { describe, it, expect, afterAll, beforeAll } from 'bun:test'
import { setupPasskey, listPasskeys, deletePasskey, renamePasskey, passkeyRawId } from '../setupPasskey'
import { createAssertion, type MyChartCreationOptions } from '../softwareAuthenticator'
import { silenceLogger, resetLogSink } from '../../../../shared/logger'
import { myChartErrorCode } from '../../../../shared/errorCodes'
import { SessionExpiredError } from '../../core/makeAuthenticatedRequest'
import {
  createMockRequest,
  jsonResponse,
  htmlResponse,
  SIGNED_OUT_LOGIN_PAGE,
  type RouteHandler,
} from './mockMyChartRequest'

const CSRF = 'csrf-token-for-tests'
const HOSTNAME = 'mychart.example.org'
const ORIGIN = `https://${HOSTNAME}`

beforeAll(silenceLogger)
afterAll(resetLogSink)

/**
 * WebAuthn creation options in the shape MyChart's GenerateCreateRequest
 * returns them. `rp.id` is empty on real instances — the authenticator is
 * expected to derive the relying-party id from the origin.
 */
function creationOptions(overrides: Partial<MyChartCreationOptions> = {}): MyChartCreationOptions {
  return {
    rp: { id: '', name: 'Example Health MyChart' },
    attestation: 'none',
    authenticatorSelection: {
      requireResidentKey: true,
      residentKey: 'required',
      userVerification: 'preferred',
    },
    challenge: Buffer.from('challenge-bytes-32-chars-long!!!').toString('base64'),
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
    timeout: 60000,
    user: {
      id: Buffer.from('user-handle').toString('base64'),
      name: 'testuser',
      displayName: 'Test User',
    },
    excludeCredentials: [],
    ...overrides,
  }
}

function happyRoutes(overrides: Record<string, RouteHandler> = {}): Record<string, RouteHandler> {
  return {
    '/Home/CSRFToken': () => jsonResponse({ Token: CSRF }),
    '/api/passkey-management/GenerateCreateRequest': () =>
      jsonResponse({ success: true, data: creationOptions() }),
    '/api/passkey-management/CreatePasskey': () =>
      jsonResponse({ success: true, data: { rawId: 'server-side-raw-id', name: 'Passkey 1' } }),
    '/api/passkey-management/RenamePasskey': () => jsonResponse({ success: true }),
    ...overrides,
  }
}

/** Routes where the CSRF token can never be resolved. */
const noCsrfRoutes: Record<string, RouteHandler> = {
  '/Home/CSRFToken': () => new Response('', { status: 200 }),
  '/Home': () => htmlResponse('<html><body>no token</body></html>'),
}

// ---------------------------------------------------------------------------
// setupPasskey — happy path
// ---------------------------------------------------------------------------

describe('setupPasskey — successful registration', () => {
  it('returns a credential and submits the attestation to CreatePasskey', async () => {
    const { req, calls, callTo } = createMockRequest(happyRoutes(), { hostname: HOSTNAME })

    const credential = await setupPasskey(req)

    expect(credential).not.toBeNull()
    expect(calls.map(c => c.path)).toEqual([
      '/MyChart/Home/CSRFToken',
      '/MyChart/api/passkey-management/GenerateCreateRequest',
      '/MyChart/api/passkey-management/CreatePasskey',
    ])

    const submitted = callTo('/api/passkey-management/CreatePasskey').json<{
      rawId: string
      attestationData: string
      clientDataJSON: string
      indexForDefaultName: number
    }>()
    // The credential handed back to the caller must be the same one the server
    // was told about, or every later login signs with the wrong key.
    expect(submitted.rawId).toBe(credential.credentialId)
    expect(submitted.attestationData.length).toBeGreaterThan(0)
    expect(submitted.clientDataJSON.length).toBeGreaterThan(0)
  })

  it('produces a credential that can actually sign an assertion', async () => {
    // A registration that returns an unusable private key would pass every
    // shape assertion above and still fail at the first login.
    const { req } = createMockRequest(happyRoutes(), { hostname: HOSTNAME })

    const credential = await setupPasskey(req)
    expect(credential).not.toBeNull()

    const assertion = createAssertion(
      credential,
      Buffer.from('login-challenge').toString('base64'),
      ORIGIN,
    )
    expect(assertion.rawId).toBe(credential.credentialId)
    expect(assertion.authenticatorAssertion.signature.length).toBeGreaterThan(0)
    expect(credential.signCount).toBe(1)
  })

  it('derives the relying-party id from the origin when the server sends an empty rp.id', async () => {
    const { req } = createMockRequest(happyRoutes(), { hostname: HOSTNAME })
    const credential = await setupPasskey(req)
    expect(credential.rpId).toBe(HOSTNAME)
  })

  it('honours an explicit rp.id when the server sends one', async () => {
    const { req } = createMockRequest(
      happyRoutes({
        '/api/passkey-management/GenerateCreateRequest': () =>
          jsonResponse({ success: true, data: creationOptions({ rp: { id: 'example.org', name: 'Example' } }) }),
      }),
      { hostname: HOSTNAME },
    )
    const credential = await setupPasskey(req)
    expect(credential.rpId).toBe('example.org')
  })

  it('names the new passkey one past the existing ones', async () => {
    // MyChart labels the passkey "Passkey <n>"; n comes from the count of
    // credentials the server already excluded.
    const { req, callTo } = createMockRequest(
      happyRoutes({
        '/api/passkey-management/GenerateCreateRequest': () =>
          jsonResponse({
            success: true,
            data: creationOptions({
              excludeCredentials: [
                { id: 'existing-one', type: 'public-key' },
                { id: 'existing-two', type: 'public-key' },
              ],
            }),
          }),
      }),
      { hostname: HOSTNAME },
    )

    await setupPasskey(req)

    expect(callTo('/api/passkey-management/CreatePasskey').json<{ indexForDefaultName: number }>()
      .indexForDefaultName).toBe(3)
  })

  it('sends the CSRF token and the CORS-shaped headers MyChart requires', async () => {
    const { req, calls } = createMockRequest(happyRoutes(), { hostname: HOSTNAME })
    await setupPasskey(req)

    const apiCalls = calls.filter(c => c.path.includes('passkey-management'))
    expect(apiCalls.length).toBe(2)
    for (const call of apiCalls) {
      expect(call.method).toBe('POST')
      expect(call.headers['__RequestVerificationToken']).toBe(CSRF)
      expect(call.headers['X-Requested-With']).toBe('XMLHttpRequest')
      expect(call.headers['origin']).toBe(ORIGIN)
      // The scraper must override the navigation defaults makeRequest applies,
      // or the endpoint rejects the request as a cross-document navigation.
      expect(call.headers['Sec-Fetch-Dest']).toBe('empty')
      expect(call.headers['Sec-Fetch-Mode']).toBe('cors')
    }
  })

  it('builds the origin from the request protocol, not a hardcoded https', async () => {
    const { req, calls } = createMockRequest(happyRoutes(), { hostname: 'localhost:4000' })
    req.protocol = 'http'

    await setupPasskey(req)

    expect(calls.find(c => c.path.includes('GenerateCreateRequest'))!.headers['origin'])
      .toBe('http://localhost:4000')
  })

  // The server's answer to GenerateCreateRequest / CreatePasskey is Pascal-cased
  // on some instances and camel-cased on others.
  it('accepts a Pascal-cased Success/Data envelope', async () => {
    const { req } = createMockRequest(
      happyRoutes({
        '/api/passkey-management/GenerateCreateRequest': () =>
          jsonResponse({ Success: true, Data: creationOptions() }),
        '/api/passkey-management/CreatePasskey': () => jsonResponse({ Success: true }),
      }),
      { hostname: HOSTNAME },
    )
    expect(await setupPasskey(req)).not.toBeNull()
  })

  for (const body of [
    { label: 'rawId', value: { rawId: 'abc' } },
    { label: 'RawId', value: { RawId: 'abc' } },
    { label: 'success', value: { success: true } },
    { label: 'Success', value: { Success: true } },
    { label: 'name', value: { name: 'Passkey 1' } },
    { label: 'Name', value: { Name: 'Passkey 1' } },
  ]) {
    it(`treats a CreatePasskey response keyed on "${body.label}" as success`, async () => {
      const { req } = createMockRequest(
        happyRoutes({ '/api/passkey-management/CreatePasskey': () => jsonResponse(body.value) }),
        { hostname: HOSTNAME },
      )
      expect(await setupPasskey(req)).not.toBeNull()
    })
  }

  it('still returns the credential when CreatePasskey answers 200 with an unfamiliar shape', async () => {
    // Documented fallback: a 200 means the server took it, so hand back the
    // credential rather than throwing away a passkey that may well be live.
    const { req } = createMockRequest(
      happyRoutes({ '/api/passkey-management/CreatePasskey': () => jsonResponse({ unexpected: 'shape' }) }),
      { hostname: HOSTNAME },
    )
    expect(await setupPasskey(req)).not.toBeNull()
  })
})

// ---------------------------------------------------------------------------
// setupPasskey — naming the credential
// ---------------------------------------------------------------------------

describe('setupPasskey — an answer with no sign it worked', () => {
  const noSign = { '/api/passkey-management/CreatePasskey': () => jsonResponse({}) }

  it('reads the passkeys back and returns the credential when MyChart lists it', async () => {
    let created = ''
    const { req, calls } = createMockRequest(happyRoutes({
      '/api/passkey-management/CreatePasskey': (call) => {
        created = call.json<{ rawId: string }>().rawId
        return jsonResponse({})
      },
      // MyChart may list it URL-safe where we sent standard base64.
      '/api/passkey-management/LoadPasskeyInfo': () =>
        jsonResponse({ passkeys: [{ rawId: created.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), name: 'Passkey 1' }] }),
    }), { hostname: HOSTNAME })

    const credential = await setupPasskey(req)
    expect(credential.credentialId).toBe(created)
    expect(calls.some(c => c.path.includes('LoadPasskeyInfo'))).toBe(true)
  })

  it('throws MYCHART_WRITE_NOT_CONFIRMED when MyChart does not list it', async () => {
    const { req } = createMockRequest(happyRoutes({
      ...noSign,
      '/api/passkey-management/LoadPasskeyInfo': () => jsonResponse({ passkeys: [{ rawId: 'someone-elses', name: 'Passkey 1' }] }),
    }), { hostname: HOSTNAME })
    const err = (await setupPasskey(req).then(() => null, (e: unknown) => e)) as { code?: string } | null
    expect(err?.code).toBe('MYCHART_WRITE_NOT_CONFIRMED')
  })

  it('returns the credential when the list cannot be read, rather than discard a passkey that may be live', async () => {
    const { req } = createMockRequest(happyRoutes({
      ...noSign,
      '/api/passkey-management/LoadPasskeyInfo': () => jsonResponse({}, 500),
    }), { hostname: HOSTNAME })
    expect(await setupPasskey(req)).not.toBeNull()
  })

  it('does not read the list back when MyChart said it worked', async () => {
    const { req, calls } = createMockRequest(happyRoutes(), { hostname: HOSTNAME })
    await setupPasskey(req)
    expect(calls.some(c => c.path.includes('LoadPasskeyInfo'))).toBe(false)
  })
})

describe('setupPasskey — naming the credential', () => {
  it('names it with a second request, because registration takes no name', async () => {
    const { req, calls, callTo } = createMockRequest(happyRoutes(), { hostname: HOSTNAME })

    await setupPasskey(req, 'OpenRecord')

    expect(calls.map(c => c.path)).toEqual([
      '/MyChart/Home/CSRFToken',
      '/MyChart/api/passkey-management/GenerateCreateRequest',
      '/MyChart/api/passkey-management/CreatePasskey',
      '/MyChart/api/passkey-management/RenamePasskey',
    ])
    // `newName`, not `name`: the field MyChart's own settings page sends.
    expect(callTo('/api/passkey-management/RenamePasskey').json<{ rawId: string; newName: string }>())
      .toEqual({ rawId: 'server-side-raw-id', newName: 'OpenRecord' })
    // The rename reuses the CSRF token registration already fetched.
    expect(calls.filter(c => c.path.includes('CSRFToken')).length).toBe(1)
  })

  it('renames by the id it sent when CreatePasskey echoes none back', async () => {
    const { req, callTo } = createMockRequest(
      happyRoutes({ '/api/passkey-management/CreatePasskey': () => jsonResponse({ success: true }) }),
      { hostname: HOSTNAME },
    )

    const credential = await setupPasskey(req, 'OpenRecord')

    expect(callTo('/api/passkey-management/RenamePasskey').json<{ rawId: string }>().rawId)
      .toBe(credential.credentialId)
  })

  it('reads a Pascal-cased RawId off the CreatePasskey envelope', async () => {
    const { req, callTo } = createMockRequest(
      happyRoutes({
        '/api/passkey-management/CreatePasskey': () =>
          jsonResponse({ Success: true, Data: { RawId: 'pascal-raw-id' } }),
      }),
      { hostname: HOSTNAME },
    )

    await setupPasskey(req, 'OpenRecord')

    expect(callTo('/api/passkey-management/RenamePasskey').json<{ rawId: string }>().rawId)
      .toBe('pascal-raw-id')
  })

  it('does not call RenamePasskey when no name is given', async () => {
    const { req, calls } = createMockRequest(happyRoutes(), { hostname: HOSTNAME })

    await setupPasskey(req)

    expect(calls.some(c => c.path.includes('RenamePasskey'))).toBe(false)
  })

  it('still returns the credential when the rename fails', async () => {
    // The passkey is registered and will log in; it just kept MyChart's
    // default name. Withdrawing it from the caller would lose a live
    // credential over a label.
    const { req } = createMockRequest(
      happyRoutes({
        '/api/passkey-management/RenamePasskey': () => new Response('', { status: 500 }),
      }),
      { hostname: HOSTNAME },
    )

    expect(await setupPasskey(req, 'OpenRecord')).not.toBeNull()
  })
})

// ---------------------------------------------------------------------------
// renamePasskey
// ---------------------------------------------------------------------------

describe('renamePasskey', () => {
  it('posts the id and the new name, and reports success', async () => {
    const { req, callTo } = createMockRequest(happyRoutes(), { hostname: HOSTNAME })

    expect(await renamePasskey(req, 'raw-id', 'A new label')).toBe(true)

    const call = callTo('/api/passkey-management/RenamePasskey')
    expect(call.json()).toEqual({ rawId: 'raw-id', newName: 'A new label' })
    expect(call.headers['__RequestVerificationToken']).toBe(CSRF)
  })

  it('reports failure on a non-200', async () => {
    const { req } = createMockRequest(
      happyRoutes({ '/api/passkey-management/RenamePasskey': () => new Response('', { status: 403 }) }),
      { hostname: HOSTNAME },
    )
    expect(await renamePasskey(req, 'raw-id', 'A new label')).toBe(false)
  })

  it('reports failure when the CSRF token cannot be read', async () => {
    const { req, calls } = createMockRequest(noCsrfRoutes, { hostname: HOSTNAME })
    expect(await renamePasskey(req, 'raw-id', 'A new label')).toBe(false)
    expect(calls.some(c => c.path.includes('RenamePasskey'))).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// setupPasskey — failure paths
// ---------------------------------------------------------------------------

describe('setupPasskey — failure paths', () => {
  /** The code off a rejected setupPasskey, which must never resolve. */
  async function codeFrom(promise: Promise<unknown>): Promise<string | null> {
    try {
      await promise
    } catch (err) {
      return myChartErrorCode(err)
    }
    throw new Error('setupPasskey resolved where it should have thrown')
  }

  it('propagates a dead session as such, not as a missing CSRF token', async () => {
    // The CSRF fetch is the first call of the flow and goes through
    // makeAuthenticatedRequest, so an expired session surfaces right there —
    // and must not arrive as MYCHART_NO_VERIFICATION_TOKEN, which is marked
    // retryable. There is no token because nobody is signed in; the fix is to
    // sign in. No reauthenticate hook is wired here, so renewal fails without
    // a further request, which is the unrenewable case the code names.
    const { req } = createMockRequest({ '*': () => htmlResponse(SIGNED_OUT_LOGIN_PAGE) })

    await expect(setupPasskey(req)).rejects.toBeInstanceOf(SessionExpiredError)
    expect(await codeFrom(setupPasskey(req))).toBe('MYCHART_SESSION_EXPIRED')
  })

  it('reports a missing CSRF token as a token failure, not as an unsupported instance', async () => {
    // The failure behind issue #669: the only one of these seen in the field,
    // and the one the caller used to describe as an instance that disables
    // portal passkey registration.
    const { req, calls } = createMockRequest({ ...happyRoutes(), ...noCsrfRoutes }, { hostname: HOSTNAME })

    expect(await codeFrom(setupPasskey(req))).toBe('MYCHART_NO_VERIFICATION_TOKEN')
    // No key is generated and nothing is sent without a token.
    expect(calls.some(c => c.path.includes('passkey-management'))).toBe(false)
  })

  it('reports the status when GenerateCreateRequest errors', async () => {
    const { req, callsTo } = createMockRequest(
      happyRoutes({ '/api/passkey-management/GenerateCreateRequest': () => jsonResponse({}, 500) }),
      { hostname: HOSTNAME },
    )

    expect(await codeFrom(setupPasskey(req))).toBe('MYCHART_HTTP_ERROR')
    expect(callsTo('/api/passkey-management/CreatePasskey').length).toBe(0)
  })

  it('carries the status and the endpoint on the error, not what the body said', async () => {
    // These bodies carry WebAuthn challenges, so nothing from one may reach a log.
    const { req } = createMockRequest(
      happyRoutes({
        '/api/passkey-management/GenerateCreateRequest': () =>
          jsonResponse({ secretish: 'challenge-material' }, 503),
      }),
      { hostname: HOSTNAME },
    )

    await expect(setupPasskey(req)).rejects.toMatchObject({
      status: 503,
      path: '/api/passkey-management/GenerateCreateRequest',
    })
    await expect(setupPasskey(req)).rejects.not.toThrow('challenge-material')
  })

  for (const [label, body] of [
    ['reports failure', { success: false, errors: ['Passkeys are disabled for this account'] }],
    ['carries no creation options', { success: true }],
    ['carries no challenge', { success: true, data: { ...creationOptions(), challenge: '' } }],
  ] as const) {
    it(`reports a challenge failure when GenerateCreateRequest answers 200 but ${label}`, async () => {
      // Signing an empty challenge would produce an assertion the server can
      // never match, so this has to fail rather than register a dud — and
      // none of these three answers says whether the instance offers
      // registration at all, so none of them claims it does not.
      const { req, callsTo } = createMockRequest(
        happyRoutes({ '/api/passkey-management/GenerateCreateRequest': () => jsonResponse(body) }),
        { hostname: HOSTNAME },
      )

      expect(await codeFrom(setupPasskey(req))).toBe('MYCHART_PASSKEY_CHALLENGE_FAILED')
      expect(callsTo('/api/passkey-management/CreatePasskey').length).toBe(0)
    })
  }

  it('reports the status when CreatePasskey errors', async () => {
    const { req } = createMockRequest(
      happyRoutes({
        '/api/passkey-management/CreatePasskey': () =>
          jsonResponse({ success: false, errors: ['Not logged in'] }, 401),
      }),
      { hostname: HOSTNAME },
    )
    expect(await codeFrom(setupPasskey(req))).toBe('MYCHART_HTTP_ERROR')
  })

  it('refuses before any request on a host behind its own login portal', async () => {
    // The one genuine "this host will not do it" case the library can
    // determine: a MyChart passkey behind an SSO portal would never be used.
    const { req, calls } = createMockRequest(happyRoutes(), { hostname: 'mychart.stanfordhealthcare.org' })

    expect(await codeFrom(setupPasskey(req))).toBe('MYCHART_CREDENTIAL_SETUP_UNSUPPORTED')
    expect(calls.length).toBe(0)
  })
})

// ---------------------------------------------------------------------------
// listPasskeys
// ---------------------------------------------------------------------------

describe('listPasskeys', () => {
  const passkeys = [{ rawId: 'a', name: 'Passkey 1' }, { rawId: 'b', name: 'Passkey 2' }]

  function listRoutes(handler: RouteHandler): Record<string, RouteHandler> {
    return {
      '/Home/CSRFToken': () => jsonResponse({ Token: CSRF }),
      '/api/passkey-management/LoadPasskeyInfo': handler,
    }
  }

  it('returns the passkeys from a camel-cased response', async () => {
    const { req, callTo } = createMockRequest(listRoutes(() => jsonResponse({ passkeys })), { hostname: HOSTNAME })

    expect(await listPasskeys(req)).toEqual(passkeys)
    expect(callTo('/api/passkey-management/LoadPasskeyInfo').json<{ hostname: string }>()).toEqual({ hostname: HOSTNAME })
  })

  it('returns the passkeys from a Pascal-cased response', async () => {
    const { req } = createMockRequest(listRoutes(() => jsonResponse({ Passkeys: passkeys })), { hostname: HOSTNAME })
    expect(await listPasskeys(req)).toEqual(passkeys)
  })

  it('returns the passkeys from a response that wraps them in data', async () => {
    const { req } = createMockRequest(listRoutes(() => jsonResponse({ success: true, data: { passkeys, lastAuthentication: { hasAuthenticated: true } } })), { hostname: HOSTNAME })
    expect(await listPasskeys(req)).toEqual(passkeys)
  })

  it('returns the passkeys from a Pascal-cased list inside a Pascal-cased envelope', async () => {
    const { req } = createMockRequest(listRoutes(() => jsonResponse({ Success: true, Data: { Passkeys: passkeys } })), { hostname: HOSTNAME })
    expect(await listPasskeys(req)).toEqual(passkeys)
  })

  it('returns an empty list — not null — when the account has no passkeys', async () => {
    // Callers distinguish "none registered" from "could not ask"; collapsing
    // the two would make an error look like an empty account.
    const { req } = createMockRequest(listRoutes(() => jsonResponse({ lastAuthentication: null })), { hostname: HOSTNAME })
    expect(await listPasskeys(req)).toEqual([])
  })

  it('returns null when the endpoint errors', async () => {
    const { req } = createMockRequest(listRoutes(() => jsonResponse({}, 500)), { hostname: HOSTNAME })
    expect(await listPasskeys(req)).toBeNull()
  })

  it('returns null when there is no CSRF token', async () => {
    const { req, calls } = createMockRequest(
      { ...listRoutes(() => jsonResponse({ passkeys })), ...noCsrfRoutes },
      { hostname: HOSTNAME },
    )
    expect(await listPasskeys(req)).toBeNull()
    expect(calls.some(c => c.path.includes('LoadPasskeyInfo'))).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// passkeyRawId
// ---------------------------------------------------------------------------

describe('passkeyRawId', () => {
  it('reads a camel-cased id', () => {
    expect(passkeyRawId({ rawId: 'a', name: 'Passkey 1' })).toBe('a')
  })

  it('reads a Pascal-cased id', () => {
    expect(passkeyRawId({ RawId: 'a', Name: 'Passkey 1' })).toBe('a')
  })

  it('returns undefined for an entry with no id, rather than a value deletePasskey would post', () => {
    // An empty string would reach DeletePasskey and delete nothing, or
    // something else; the caller has to be able to skip the entry.
    expect(passkeyRawId({ name: 'Passkey 1' })).toBeUndefined()
    expect(passkeyRawId({ rawId: '' })).toBeUndefined()
    expect(passkeyRawId({ rawId: 42 })).toBeUndefined()
    expect(passkeyRawId(null)).toBeUndefined()
    expect(passkeyRawId(undefined)).toBeUndefined()
    expect(passkeyRawId('a')).toBeUndefined()
  })
})

// ---------------------------------------------------------------------------
// deletePasskey
// ---------------------------------------------------------------------------

describe('deletePasskey', () => {
  function deleteRoutes(handler: RouteHandler): Record<string, RouteHandler> {
    return {
      '/Home/CSRFToken': () => jsonResponse({ Token: CSRF }),
      '/api/passkey-management/DeletePasskey': handler,
    }
  }

  it('posts the rawId and reports success', async () => {
    const { req, callTo } = createMockRequest(
      deleteRoutes(() => jsonResponse({ success: true })),
      { hostname: HOSTNAME },
    )

    expect(await deletePasskey(req, 'raw-id-to-delete')).toBe(true)
    expect(callTo('/api/passkey-management/DeletePasskey').json<{ rawId: string }>()).toEqual({ rawId: 'raw-id-to-delete' })
  })

  it('reports failure when the endpoint errors', async () => {
    const { req } = createMockRequest(deleteRoutes(() => jsonResponse({ success: false }, 400)), { hostname: HOSTNAME })
    expect(await deletePasskey(req, 'raw-id-to-delete')).toBe(false)
  })

  it('reports failure without calling the endpoint when there is no CSRF token', async () => {
    const { req, calls } = createMockRequest(
      { ...deleteRoutes(() => jsonResponse({ success: true })), ...noCsrfRoutes },
      { hostname: HOSTNAME },
    )
    expect(await deletePasskey(req, 'raw-id-to-delete')).toBe(false)
    expect(calls.some(c => c.path.includes('DeletePasskey'))).toBe(false)
  })
})
