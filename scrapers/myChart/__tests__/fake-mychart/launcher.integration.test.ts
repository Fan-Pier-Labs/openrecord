// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * `startFakeMyChart()` — the published entry point a consumer of the npm
 * package boots in their own `beforeAll`.
 *
 * This suite is the one place that exercises the fake the way an outside
 * project does: start the server from the library, log in through the real
 * scrapers, drive the control surface, stop it. The flows asserted here are the
 * ones a hand-written stand-in gets wrong — the two-step 2FA handoff in
 * particular, where the code is delivered out of band and the request has to
 * survive until it arrives.
 *
 * Unlike its neighbours it does NOT use the shared server on
 * `FAKE_MYCHART_HOST`, so it neither needs nor performs the usual
 * `resetFakeMyChart` in `beforeAll`: every server here is its own process,
 * started and stopped by the test.
 *
 * What it needs that its neighbours don't is `fake-mychart`'s own production
 * build — it starts the server from this source tree, so `.next` has to exist.
 * That build is not part of a plain `bun install`, so outside CI this suite
 * skips with the command to fix it rather than failing in a worktree whose
 * owner was running some other suite. Inside CI it always runs: the workflow
 * builds it in a step of its own, and a skip there would be the silent-pass
 * failure mode — exactly the arrangement
 * `tests/integration/ci/fake-mychart-passkey-ui.integration.test.ts` uses for
 * its Chromium download.
 */

import { describe, it, expect, beforeAll, afterAll } from 'bun:test'
import { startFakeMyChart, fakeMyChartIsBuilt, type FakeMyChartHandle } from '../../../../fake-mychart/src/launcher'
import { myChartUserPassLogin, complete2faFlow } from '../../auth/login'
import { getMyChartProfile } from '../../chart/profile/profile'

const skip = !process.env.CI && !fakeMyChartIsBuilt()
if (skip) {
  console.warn(
    '[startFakeMyChart] skipped: no fake-mychart production build. Build it with `cd fake-mychart && bun install && bun run build`.',
  )
}

// Hooks live inside the describe so a skipped suite starts no server.
describe.skipIf(skip)('startFakeMyChart', () => {
  let srv: FakeMyChartHandle

  beforeAll(async () => { srv = await startFakeMyChart() })
  afterAll(async () => { await srv?.close() })

  it('picks a free port and answers on it', () => {
    expect(srv.port).toBeGreaterThan(0)
    expect(srv.url).toBe(`http://127.0.0.1:${srv.port}`)
    expect(srv.host).toBe(`127.0.0.1:${srv.port}`)
  })

  it('logs homer in and serves his chart', async () => {
    const login = await myChartUserPassLogin({ hostname: srv.host, user: 'homer', pass: 'donuts123', protocol: 'http' })
    expect(login.state).toBe('logged_in')
    if (login.state !== 'logged_in') return
    const profile = await getMyChartProfile(login.mychartRequest)
    expect(profile?.mrn).toBe('742')
  }, 20_000)

  it('completes marge’s 2FA with the code the server delivered', async () => {
    // The whole point of handing a consumer a real server: the code is minted
    // server-side and read back out of band, so the two-step handoff is tested
    // instead of assumed.
    const login = await myChartUserPassLogin({ hostname: srv.host, user: 'marge', pass: 'donuts123', protocol: 'http' })
    expect(login.state).toBe('need_2fa')
    if (login.state !== 'need_2fa') return

    const delivered = await srv.outbox('marge')
    expect(delivered).toHaveLength(1)
    expect(delivered[0]?.code).toMatch(/^\d{6}$/)

    const finished = await complete2faFlow({ mychartRequest: login.mychartRequest, code: delivered[0]!.code })
    expect(finished.state).toBe('logged_in')
  }, 25_000)

  it('resets the state it just accumulated', async () => {
    expect((await srv.outbox('marge')).length).toBeGreaterThan(0)
    await srv.reset()
    expect(await srv.outbox('marge')).toEqual([])
  })

  it('flips the test knobs and reports the mode back', async () => {
    try {
      expect(await srv.mode({ mode: 'root' })).toMatchObject({ ok: true, mode: 'root' })
    } finally {
      await srv.reset()
    }
  })

  it('serves the fixtures it reads off disk', async () => {
    // Three directories are read relative to the server's working directory
    // (page assets, directory logos, CLO imaging). They are the part of the
    // tarball easiest to forget, and nothing else here would notice: in a
    // checkout they resolve whether or not `files` lists them.
    const page = await fetch(`${srv.url}/MyChart/Authentication/Login`)
    expect(page.status).toBe(200)
    expect(await page.text()).toContain('donuts123')

    const logo = await fetch(`${srv.url}/mychartdotorg/site/en-US/images/login/default.png`)
    expect(logo.status).toBe(200)
    expect((await logo.arrayBuffer()).byteLength).toBeGreaterThan(0)

    // `/e/*` reads the CLO fixtures at module load, so a missing one surfaces
    // as a 500 on the first request rather than at startup.
    expect((await fetch(`${srv.url}/e/viewer`)).status).toBe(200)
  }, 15_000)

  it('runs a second instance alongside the first, and close() stops it', async () => {
    const other = await startFakeMyChart()
    try {
      expect(other.port).not.toBe(srv.port)
      const login = await myChartUserPassLogin({ hostname: other.host, user: 'homer', pass: 'donuts123', protocol: 'http' })
      expect(login.state).toBe('logged_in')
    } finally {
      await other.close()
    }
    await other.close() // idempotent
    expect(fetch(`${other.url}/api/health`)).rejects.toThrow()
  }, 30_000)
})
