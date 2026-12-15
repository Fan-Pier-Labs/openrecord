// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect, afterEach } from 'bun:test'
import { sessionStore, setKeepAlive } from '../sessionStore'
import type { MyChartRequest } from '../myChartRequest'

function makeMockRequest(overrides: { status?: number; location?: string; body?: string } = {}) {
  const status = overrides.status ?? 200
  const body = overrides.body ?? '1'
  const headers = new Headers()
  if (overrides.location) headers.set('Location', overrides.location)

  return {
    makeRequest: async () => ({ status, headers, text: async () => body }),
    serialize: async () => '{}',
    getCookieInfo: () => ({ count: 5, names: ['cookie1'] }),
    hostname: 'test.example.com',
    firstPathPart: '/MyChart',
  } as unknown as MyChartRequest
}

afterEach(() => {
  // Clean up sessions after each test
  for (const [token] of sessionStore.all()) {
    sessionStore.delete(token)
  }
  sessionStore.stopKeepalive()
})

describe('sessionStore', () => {
  it('set and get', () => {
    const req = makeMockRequest()
    sessionStore.set('token-1', req)
    expect(sessionStore.get('token-1')).toBe(req)
    expect(sessionStore.has('token-1')).toBe(true)
  })

  it('getEntry returns full entry', () => {
    const req = makeMockRequest()
    sessionStore.set('token-2', req, { hostname: 'custom.host' })
    const entry = sessionStore.getEntry('token-2')
    expect(entry).toBeDefined()
    expect(entry!.hostname).toBe('custom.host')
    expect(entry!.status).toBe('logged_in')
    expect(entry!.request).toBe(req)
  })

  it('get returns undefined for missing token', () => {
    expect(sessionStore.get('nonexistent')).toBeUndefined()
  })

  it('delete removes session', () => {
    sessionStore.set('token-3', makeMockRequest())
    expect(sessionStore.has('token-3')).toBe(true)
    sessionStore.delete('token-3')
    expect(sessionStore.has('token-3')).toBe(false)
  })

  it('setStatus updates status', () => {
    sessionStore.set('token-4', makeMockRequest())
    expect(sessionStore.getEntry('token-4')!.status).toBe('logged_in')
    sessionStore.setStatus('token-4', 'expired')
    expect(sessionStore.getEntry('token-4')!.status).toBe('expired')
  })

  it('active() only returns logged_in sessions', () => {
    sessionStore.set('active-1', makeMockRequest())
    sessionStore.set('expired-1', makeMockRequest())
    sessionStore.setStatus('expired-1', 'expired')
    sessionStore.set('active-2', makeMockRequest())

    const active = sessionStore.active()
    expect(active.length).toBe(2)
    expect(active.map(([id]) => id).sort()).toEqual(['active-1', 'active-2'])
  })

  it('size tracks session count', () => {
    expect(sessionStore.size).toBe(0)
    sessionStore.set('s1', makeMockRequest())
    sessionStore.set('s2', makeMockRequest())
    expect(sessionStore.size).toBe(2)
    sessionStore.delete('s1')
    expect(sessionStore.size).toBe(1)
  })
})

describe('sessionStore keepalive', () => {
  it('runKeepalive marks expired sessions when keepalive returns 0', async () => {
    const req = makeMockRequest({ status: 200, body: '0' })
    sessionStore.set('expire-me', req)
    await sessionStore.runKeepalive()
    expect(sessionStore.getEntry('expire-me')!.status).toBe('expired')
  })

  it('runKeepalive keeps alive sessions on 200', async () => {
    const req = makeMockRequest({ status: 200 })
    sessionStore.set('keep-me', req)
    await sessionStore.runKeepalive()
    expect(sessionStore.getEntry('keep-me')!.status).toBe('logged_in')
  })

  it('runKeepalive marks error only after 3 consecutive throws', async () => {
    const req = {
      makeRequest: async () => { throw new Error('fail') },
      getCookieInfo: () => ({ count: 0, names: [] }),
      hostname: 'test.example.com',
    } as unknown as MyChartRequest
    sessionStore.set('error-me', req)
    await sessionStore.runKeepalive()
    expect(sessionStore.getEntry('error-me')!.status).toBe('logged_in') // 1st failure — not yet
    await sessionStore.runKeepalive()
    expect(sessionStore.getEntry('error-me')!.status).toBe('logged_in') // 2nd failure — not yet
    await sessionStore.runKeepalive()
    expect(sessionStore.getEntry('error-me')!.status).toBe('error') // 3rd failure → marked error
  })

  it('runKeepalive calls both keepalive endpoints per session', async () => {
    let callCount = 0
    const req = {
      makeRequest: async () => { callCount++; return { status: 200, headers: new Headers(), text: async () => '1' } },
      getCookieInfo: () => ({ count: 5, names: [] }),
      hostname: 'test.example.com',
    } as unknown as MyChartRequest
    sessionStore.set('count-me', req)
    await sessionStore.runKeepalive()
    expect(callCount).toBe(2)
  })

  it('never signs in from the heartbeat, even with a re-login hook wired', async () => {
    let logins = 0
    const req = {
      makeRequest: async () => ({ status: 200, headers: new Headers(), text: async () => '0' }),
      getCookieInfo: () => ({ count: 5, names: [] }),
      hostname: 'test.example.com',
      reauthenticate: async () => { logins++; return true },
    } as unknown as MyChartRequest
    sessionStore.set('no-relogin', req)

    await sessionStore.runKeepalive()
    // A real request succeeding puts it back in rotation; the next dead ping
    // still only marks it expired.
    sessionStore.registerForKeepalive(req)
    await sessionStore.runKeepalive()

    expect(logins).toBe(0)
    expect(sessionStore.getEntry('no-relogin')!.status).toBe('expired')
  })

  it('startKeepalive is idempotent', () => {
    const stop1 = sessionStore.startKeepalive()
    const stop2 = sessionStore.startKeepalive()
    stop1()
    stop2() // should not throw
  })

  it('stopKeepalive is safe when not started', () => {
    sessionStore.stopKeepalive() // should not throw
  })
})

describe('setKeepAlive', () => {
  afterEach(() => setKeepAlive(true))

  it('off: registerForKeepalive enrolls nothing and starts no interval', () => {
    setKeepAlive(false)
    expect(sessionStore.keepAliveEnabled).toBe(false)
    sessionStore.registerForKeepalive(makeMockRequest())
    expect(sessionStore.size).toBe(0)
    sessionStore.startKeepalive()
    expect((sessionStore as unknown as { intervalHandle: unknown }).intervalHandle).toBeNull()
  })

  it('turning it off stops the interval and drops only the sessions the keepalive enrolled', () => {
    const stored = makeMockRequest()
    sessionStore.set('client-token', stored)
    sessionStore.registerForKeepalive(makeMockRequest())
    expect(sessionStore.size).toBe(2)

    setKeepAlive(false)
    expect((sessionStore as unknown as { intervalHandle: unknown }).intervalHandle).toBeNull()
    expect(sessionStore.size).toBe(1)
    expect(sessionStore.get('client-token')).toBe(stored)
  })

  it('on again: enrollment works as before', () => {
    setKeepAlive(false)
    setKeepAlive(true)
    sessionStore.registerForKeepalive(makeMockRequest())
    expect(sessionStore.size).toBe(1)
  })
})
