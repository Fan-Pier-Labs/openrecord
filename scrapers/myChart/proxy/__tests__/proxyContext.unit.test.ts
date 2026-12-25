// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { afterAll, beforeAll, describe, it, expect, mock } from 'bun:test'
import { MyChartRequest } from '../../core/myChartRequest'
import {
  checkProxyContext,
  isOnAccountHolder,
  ensureAccountOwnerIsSelected,
  compareProfileNames,
  discoverProxyTargets,
  findProxyTarget,
  ProxyDiscoveryFailedError,
  switchProxyTarget,
  verifyActiveProxyTarget,
  withProxyTarget,
  type ProxyTarget,
} from '../proxyContext'
import { SessionExpiredError } from '../../core/makeAuthenticatedRequest'
import { myChartErrorCode } from '../../../../shared/errorCodes'
import type { RequestConfig } from '../../core/types'
import { resetLogSink, silenceLogger } from '../../../../shared/logger'

beforeAll(() => {
  silenceLogger()
})

afterAll(() => {
  resetLogSink()
})

// Opaque `WP-…` ids in the shape observed on UCSF, Renown and Carson Tahoe.
// The account holder's record carries one of these too — it is NOT blank, and
// nothing may key off the id to find it.
const SELF_ID = 'WP-4KQZ8XVC5MJH4RTLN9PWY7BDF3SGA6EU1KXNQZ2RVJM8HTCBW5YLDP4FGS7AKEN3QRXZ6UVJ9MT'
const CHILD_ID = 'WP-7NQK4XZC2VJH8RTLM3PWY6BDF9SGA5EU1KXNQZ7RVJM2HTCBW4YLDP8FGS3AKEN6QRXZ9UVJ5MT'
const SIBLING_ID = 'WP-3MFTJ9WQ2XKVN7RBZ5HLC8PYDA4GSEU6KMWJ1QRXTV9NZBHFC2LPD7YSGA5EK3UNQXWRJ8MVTZ6'

function requestWithMockedResponses(
  handler: (config: RequestConfig) => Response | Promise<Response>,
  firstPathPart: string | null = 'MyChart',
): MyChartRequest {
  const req = new MyChartRequest('mychart.example.org')
  req.setFirstPathPart(firstPathPart)
  req.makeRequest = mock(handler) as typeof req.makeRequest
  return req
}

function jsonResponse(body: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
}

function htmlResponse(body: string, init?: ResponseInit): Response {
  return new Response(body, {
    status: 200,
    headers: { 'Content-Type': 'text/html' },
    ...init,
  })
}

/**
 * Epic's error surface on the November 2025 release: the FiveHundred →
 * `/Home/Error?code=14` bounce ends on a **200 HTML page**, so the only trace
 * of the failure is the URL the response came from. `Response.url` is
 * read-only on a constructed response, hence the defineProperty.
 */
function errorPageResponse(): Response {
  const resp = htmlResponse('<html><head><title>MyChart - Oops!</title></head><body>Try again later.</body></html>')
  Object.defineProperty(resp, 'url', { value: 'https://mychart.example.org/MyChart/Home/Error?code=14' })
  return resp
}

function profileHtml(name = 'Alex Patient', dob = '1/2/2000'): string {
  return `<html><body><div class="printheader">Name: ${name} | DOB: ${dob} | MRN: 12345 | PCP: Example Clinician</div></body></html>`
}

/**
 * A `/ProxySwitch` payload in the real observed shape: every record has an
 * opaque id, self is flagged with `IsSelf`, and `LinkUrl` is relative and
 * un-prefixed — a bare `inside.asp` for the account holder, a switchcontext
 * query for proxies.
 */
function proxySwitchPayload(activeId: string = SELF_ID) {
  return {
    ProxySubjectList: [
      {
        Id: SELF_ID,
        IdEmpty: false,
        IdPrefix: 'WP-',
        DisplayName: 'Account Holder',
        LinkUrl: 'inside.asp',
        IsSelected: activeId === SELF_ID,
        IsSelf: true,
      },
      {
        Id: CHILD_ID,
        IdEmpty: false,
        IdPrefix: 'WP-',
        DisplayName: 'Casey Patient',
        LinkUrl: `inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}`,
        IsSelected: activeId === CHILD_ID,
        IsSelf: false,
      },
    ],
  }
}

describe('proxyContext', () => {
  it('discovers proxy targets from ProxySwitch JSON', async () => {
    const req = requestWithMockedResponses((config) => {
      expect(config.path).toStartWith('/ProxySwitch?noCache=')
      expect(config.headers?.['X-Requested-With']).toBe('XMLHttpRequest')
      return jsonResponse(proxySwitchPayload())
    })

    const targets = await discoverProxyTargets(req)

    expect(targets).toEqual([
      {
        id: SELF_ID,
        displayName: 'Account Holder',
        isSelf: true,
        isSelected: true,
        selectionKnown: true,
        // Relative LinkUrls get the deployment prefix put back on.
        linkUrl: '/MyChart/inside.asp',
        source: 'proxy-switch-json',
      },
      {
        id: CHILD_ID,
        displayName: 'Casey Patient',
        isSelf: false,
        isSelected: false,
        selectionKnown: true,
        linkUrl: `/MyChart/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}`,
        source: 'proxy-switch-json',
      },
    ])
  })

  it('does not treat the account holder as the record with a blank id', async () => {
    // Regression guard for the assumption this code shipped with. Three live
    // instances give self a real opaque id; only IsSelf identifies it.
    const req = requestWithMockedResponses(() => jsonResponse(proxySwitchPayload()))
    const targets = await discoverProxyTargets(req)

    expect(targets.every(t => t.id.startsWith('WP-'))).toBe(true)
    expect(targets.filter(t => t.isSelf)).toHaveLength(1)
    expect(targets.find(t => t.isSelf)!.id).toBe(SELF_ID)
  })

  it('builds switch links without a prefix on root-mounted instances', async () => {
    const req = requestWithMockedResponses(() => jsonResponse({
      ProxySubjectList: [
        { Id: SELF_ID, DisplayName: 'Account Holder', LinkUrl: 'inside.asp', IsSelected: true, IsSelf: true },
        { Id: CHILD_ID, DisplayName: 'Sam Patient', LinkUrl: '', IsSelected: false, IsSelf: false },
      ],
    }), null)

    const targets = await discoverProxyTargets(req)

    // firstPathPart is null for instances mounted at the domain root. A naive
    // template would emit '/null/inside.asp'.
    expect(targets[0]!.linkUrl).toBe('/inside.asp')
    expect(targets[1]!.linkUrl).toBe(`/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}`)
  })

  it('falls back to Home HTML proxy links when ProxySwitch JSON is unavailable', async () => {
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) {
        return new Response('not found', { status: 404 })
      }
      if (config.path === '/Home') {
        return htmlResponse(`
          <a class="proxySubjectLink currentContext" data-id="${SELF_ID}" href="/MyChart/inside.asp" aria-label="access your record">
            <span class="proxySelectorDropDownNameEllipsis">Account Holder</span>
          </a>
          <a class="proxySubjectLink" data-id="${CHILD_ID}" href="/MyChart/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}">
            <span class="proxySelectorDropDownNameEllipsis">Jordan Patient</span>
          </a>
        `)
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const targets = await discoverProxyTargets(req)

    expect(targets.map((t) => ({
      id: t.id,
      displayName: t.displayName,
      isSelf: t.isSelf,
      isSelected: t.isSelected,
      selectionKnown: t.selectionKnown,
      source: t.source,
    }))).toEqual([
      {
        id: SELF_ID,
        displayName: 'Account Holder',
        isSelf: true,
        isSelected: true,
        selectionKnown: true,
        source: 'home-html',
      },
      {
        id: CHILD_ID,
        displayName: 'Jordan Patient',
        isSelf: false,
        isSelected: false,
        selectionKnown: true,
        source: 'home-html',
      },
    ])
  })

  it('identifies self in HTML by link shape, not by a missing data-id', async () => {
    // Self carries a data-id like everyone else. What sets it apart is that its
    // link has no switchcontext query.
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return new Response('nope', { status: 404 })
      if (config.path === '/Home') {
        return htmlResponse(`
          <a class="proxySubjectLink" data-id="${SELF_ID}" href="/MyChart/inside.asp">
            <span class="proxySelectorDropDownNameEllipsis">Account Holder</span>
          </a>
          <a class="proxySubjectLink currentContext" data-id="${CHILD_ID}" href="/MyChart/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}">
            <span class="proxySelectorDropDownNameEllipsis">Jordan Patient</span>
          </a>
        `)
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const targets = await discoverProxyTargets(req)

    expect(targets.find(t => t.displayName === 'Account Holder')!.isSelf).toBe(true)
    expect(targets.find(t => t.displayName === 'Jordan Patient')!.isSelf).toBe(false)
  })

  it('discovers proxy targets from Home personalization script data', async () => {
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) {
        return jsonResponse({ ProxySubjectList: [] })
      }
      if (config.path === '/Home') {
        return htmlResponse(`
          <script>
            EpicPx.ReactContext.personalizations.proxySubjects.push({displayName:"Account Holder",id:{type:"INTERNAL",value:"${SELF_ID}"},isSelf:!0});
            EpicPx.ReactContext.personalizations.proxySubjects.push({displayName:"Taylor Patient",id:{type:"INTERNAL",value:"${CHILD_ID}"}});
          </script>
        `)
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const targets = await discoverProxyTargets(req)

    expect(targets).toEqual([
      {
        id: SELF_ID,
        displayName: 'Account Holder',
        isSelf: true,
        isSelected: false,
        selectionKnown: false,
        linkUrl: '/MyChart/inside.asp?mode=self',
        source: 'home-html',
      },
      {
        id: CHILD_ID,
        displayName: 'Taylor Patient',
        isSelf: false,
        isSelected: false,
        // The script payload carries no selection flag at all, so isSelected
        // is a default rather than a fact.
        selectionKnown: false,
        linkUrl: `/MyChart/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}`,
        source: 'home-html',
      },
    ])
  })

  it('reads the explicit isSelf flag in script data rather than inferring from a missing id', async () => {
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse({ ProxySubjectList: [] })
      if (config.path === '/Home') {
        return htmlResponse(
          `<script>EpicPx.ReactContext.personalizations.proxySubjects.push({displayName:"Account Holder",id:{type:"INTERNAL",value:"${SELF_ID}"},isSelf:!0});</script>`)
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const targets = await discoverProxyTargets(req)
    expect(targets[0]!.isSelf).toBe(true)
    expect(targets[0]!.id).toBe(SELF_ID)
  })

  // ── Empty is not the same as unknown (#646) ─────────────────────────────
  // An empty result and a failed discovery used to be the same value, so a
  // consumer deciding "am I reading the account holder's chart?" from the list
  // read a failure as "nothing to worry about". Each case below pins one side.

  it('reports no records for a single-patient account the portal answered about', async () => {
    // The JSON surface answered, and the account reaches nothing else. The
    // empty array is a fact here, and nothing may throw.
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse({ ProxySubjectList: [] })
      if (config.path === '/Home') return htmlResponse('<html><body><h1>Welcome</h1></body></html>')
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    expect(await discoverProxyTargets(req)).toEqual([])
  })

  it('reports no records when the portal serves no proxy surface at all', async () => {
    // /ProxySwitch is not deployed and Home carries no selector. A healthy
    // Home page with nothing to parse is the portal saying there is nothing
    // to switch to — the shape every single-patient account on an
    // HTML-discovery instance has, which must keep working.
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return new Response('Not Found', { status: 404 })
      if (config.path === '/Home') return htmlResponse('<html><body><h1>Welcome</h1></body></html>')
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    expect(await discoverProxyTargets(req)).toEqual([])
  })

  it('throws rather than reporting no records when neither surface answered', async () => {
    // The JSON surface broke and Home came back as Epic's error page — a 200
    // HTML body, so only the URL it came from gives the failure away.
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return new Response('boom', { status: 500 })
      if (config.path === '/Home') return errorPageResponse()
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const err = await discoverProxyTargets(req).then(() => null, (e: unknown) => e)
    expect(err).toBeInstanceOf(ProxyDiscoveryFailedError)
    expect((err as ProxyDiscoveryFailedError).reasons).toHaveLength(2)
    expect((err as ProxyDiscoveryFailedError).message).toContain('HTTP 500')
    // The whole point: it must not read as "this account has no other records".
    expect((err as ProxyDiscoveryFailedError).message).toContain('not the same as having no family-member records')
    // Branching on the cause must not mean matching on that prose.
    expect(myChartErrorCode(err)).toBe('MYCHART_PROXY_DISCOVERY_FAILED')
  })

  it('throws when the Home selector is present but no record can be read from it', async () => {
    // A failed parse of markup that IS the proxy selector — the instance
    // changed its class names, or an anchor lost its name span. Zero targets
    // here says nothing about the account.
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return new Response('Not Found', { status: 404 })
      if (config.path === '/Home') {
        return htmlResponse(`
          <a class="proxySubjectLink" data-id="${SELF_ID}" href="/MyChart/inside.asp"><span class="renamed-class">Account Holder</span></a>
          <a class="proxySubjectLink" data-id="${CHILD_ID}" href="/MyChart/inside.asp?mode=proxyswitch&eid=${CHILD_ID}"><span class="renamed-class">Jordan Patient</span></a>
        `)
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    await expect(discoverProxyTargets(req)).rejects.toBeInstanceOf(ProxyDiscoveryFailedError)
  })

  it('throws when the ProxySwitch payload lists records none of which can be read', async () => {
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) {
        // Every entry missing the one field that makes it usable.
        return jsonResponse({ ProxySubjectList: [{ Id: SELF_ID, IsSelf: true }, { Id: CHILD_ID }] })
      }
      if (config.path === '/Home') return errorPageResponse()
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    await expect(discoverProxyTargets(req)).rejects.toBeInstanceOf(ProxyDiscoveryFailedError)
  })

  it('throws when ProxySwitch answers something that is not the proxy payload', async () => {
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse({ Message: 'An error has occurred.' })
      if (config.path === '/Home') return errorPageResponse()
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const err = await discoverProxyTargets(req).then(() => null, (e: unknown) => e)
    expect(err).toBeInstanceOf(ProxyDiscoveryFailedError)
    expect((err as ProxyDiscoveryFailedError).message).toContain('no ProxySubjectList array')
  })

  it('still reports a proxy-capable account when only the JSON surface answers', async () => {
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse(proxySwitchPayload())
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const targets = await discoverProxyTargets(req)
    expect(targets).toHaveLength(2)
    expect(targets.filter(t => t.isSelf)).toHaveLength(1)
  })

  it('takes the portal\'s own empty payload even when the Home fallback then fails', async () => {
    // /ProxySwitch parsed and listed nothing. That is the one surface captured
    // from live instances, so its answer stands; the broken Home page does not
    // turn a real answer into an error.
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse({ ProxySubjectList: [] })
      if (config.path === '/Home') return errorPageResponse()
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    expect(await discoverProxyTargets(req)).toEqual([])
  })

  it('rethrows SessionExpiredError instead of turning it into a discovery failure', async () => {
    const req = requestWithMockedResponses(() => htmlResponse(
      '<html><body class="isPrelogin"><form action="/MyChart/Authentication/Login/DoLogin"></form></body></html>',
    ))

    await expect(discoverProxyTargets(req, { autoRenew: false })).rejects.toBeInstanceOf(SessionExpiredError)
  })

  it('switches proxy context and verifies the selected target', async () => {
    let activeId = SELF_ID
    const requestedUrls: string[] = []
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) {
        return jsonResponse(proxySwitchPayload(activeId))
      }

      if (config.url?.includes('switchcontext')) {
        requestedUrls.push(config.url)
        activeId = CHILD_ID
        return new Response('', {
          status: 302,
          headers: { Location: '/MyChart/Home' },
        })
      }

      if (config.url?.endsWith('/MyChart/Home')) {
        requestedUrls.push(config.url)
        return htmlResponse('ok')
      }

      if (config.path === '/Home') {
        return htmlResponse(profileHtml('Casey Patient', '3/4/2010'))
      }

      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const result = await switchProxyTarget(req, { id: CHILD_ID })

    expect(result.target.displayName).toBe('Casey Patient')
    expect(result.target.isSelected).toBe(true)
    expect(result.verifiedProfileName).toBe('Casey Patient')
    expect(result.verifiedDob).toBe('3/4/2010')
    expect(requestedUrls[0]).toBe(`https://mychart.example.org/MyChart/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}`)
  })

  it('switches back to the account holder with { self: true }, without knowing its id', async () => {
    // The portable way home. Proxy ids differ per organization, so a caller
    // must never have to look one up just to undo a switch.
    let activeId = CHILD_ID
    const requestedUrls: string[] = []
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) {
        return jsonResponse(proxySwitchPayload(activeId))
      }
      if (config.url?.endsWith('/MyChart/inside.asp')) {
        requestedUrls.push(config.url)
        activeId = SELF_ID
        return new Response('', { status: 302, headers: { Location: '/MyChart/Home' } })
      }
      if (config.url?.endsWith('/MyChart/Home')) {
        return htmlResponse('ok')
      }
      if (config.path === '/Home') {
        return htmlResponse(profileHtml('Account Holder', '1/1/1980'))
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const result = await switchProxyTarget(req, { self: true })

    expect(result.target.isSelf).toBe(true)
    expect(result.target.id).toBe(SELF_ID)
    // Followed the account holder's bare LinkUrl, exactly as served.
    expect(requestedUrls[0]).toBe('https://mychart.example.org/MyChart/inside.asp')
  })

  it('accepts id:"" as a spelling of "the account holder"', async () => {
    // Kept working because no observed instance issues a blank id, so it can't
    // collide with a real record.
    let activeId = CHILD_ID
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse(proxySwitchPayload(activeId))
      if (config.url?.endsWith('/MyChart/inside.asp')) {
        activeId = SELF_ID
        return new Response('', { status: 302, headers: { Location: '/MyChart/Home' } })
      }
      if (config.url?.endsWith('/MyChart/Home')) return htmlResponse('ok')
      if (config.path === '/Home') return htmlResponse(profileHtml('Account Holder', '1/1/1980'))
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const result = await switchProxyTarget(req, { id: '' })
    expect(result.target.isSelf).toBe(true)
    expect(result.target.id).toBe(SELF_ID)
  })

  it('switches back to the account holder by its real id too', async () => {
    let activeId = CHILD_ID
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse(proxySwitchPayload(activeId))
      if (config.url?.endsWith('/MyChart/inside.asp')) {
        activeId = SELF_ID
        return new Response('', { status: 302, headers: { Location: '/MyChart/Home' } })
      }
      if (config.url?.endsWith('/MyChart/Home')) return htmlResponse('ok')
      if (config.path === '/Home') return htmlResponse(profileHtml('Account Holder', '1/1/1980'))
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const result = await switchProxyTarget(req, { id: SELF_ID })
    expect(result.target.isSelf).toBe(true)
  })

  it('still refuses an implicit switch to self', async () => {
    const req = requestWithMockedResponses(() => jsonResponse(proxySwitchPayload(CHILD_ID)))

    // Nothing in the request names the account holder, so resolving to self
    // here would mean silently leaving the proxy record the caller asked about.
    await expect(switchProxyTarget(req, {})).rejects.toThrow('Proxy target must include self, id or displayName.')
  })

  it('confirms a switch by profile identity when the portal reports no selection', async () => {
    // The script-block fallback never marks a record as selected, so
    // confirmation has to fall back to who the profile page says we are.
    let switched = false
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) {
        return new Response('not found', { status: 404 })
      }

      if (config.url?.includes('switchcontext')) {
        switched = true
        return new Response('', { status: 302, headers: { Location: '/MyChart/Home' } })
      }

      if (config.url?.endsWith('/MyChart/Home')) {
        return htmlResponse('ok')
      }

      if (config.path === '/Home') {
        const name = switched ? 'Taylor Ann Patient' : 'Account Holder'
        return htmlResponse(`
          ${profileHtml(name, '7/8/2011')}
          <script>EpicPx.ReactContext.personalizations.proxySubjects.push({displayName:"Taylor Patient",id:{type:"INTERNAL",value:"${CHILD_ID}"}});</script>
        `)
      }

      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const result = await switchProxyTarget(req, { id: CHILD_ID })

    expect(result.target.id).toBe(CHILD_ID)
    expect(result.target.isSelected).toBe(true)
    expect(result.verifiedProfileName).toBe('Taylor Ann Patient')
  })

  it('rejects a switch that lands on a different patient', async () => {
    let activeId = SELF_ID
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) {
        return jsonResponse(proxySwitchPayload(activeId))
      }
      if (config.url?.includes('switchcontext')) {
        activeId = CHILD_ID
        return new Response('', { status: 302, headers: { Location: '/MyChart/Home' } })
      }
      if (config.url?.endsWith('/MyChart/Home')) {
        return htmlResponse('ok')
      }
      if (config.path === '/Home') {
        // Portal says the switch worked, but is serving someone else's chart.
        return htmlResponse(profileHtml('Morgan Different', '9/9/1999'))
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    await expect(switchProxyTarget(req, { id: CHILD_ID }))
      .rejects.toThrow(
        expect.objectContaining({
          message: "Proxy switch landed on the wrong patient: the portal's profile does not match the record asked for.",
          detailedMessage: "Proxy switch landed on the wrong patient: asked for 'Casey Patient', portal reports 'Morgan Different'.",
        }),
      )
  })

  it('rejects a switch that lands on a sibling sharing the surname', async () => {
    // The dangerous near-miss: same family, wrong chart. A surname comparison
    // waves this through, so confirmation has to notice that the profile we
    // landed on matches a *different* record in the list.
    const siblings = {
      ProxySubjectList: [
        { Id: SELF_ID, DisplayName: 'Homer Simpson', LinkUrl: 'inside.asp', IsSelected: false, IsSelf: true },
        { Id: CHILD_ID, DisplayName: 'Bart Simpson', LinkUrl: `inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}`, IsSelected: false, IsSelf: false },
        { Id: SIBLING_ID, DisplayName: 'Lisa Simpson', LinkUrl: `inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${SIBLING_ID}`, IsSelected: true, IsSelf: false },
      ],
    }
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse(siblings)
      if (config.url?.includes('switchcontext')) {
        return new Response('', { status: 302, headers: { Location: '/MyChart/Home' } })
      }
      if (config.url?.endsWith('/MyChart/Home')) return htmlResponse('ok')
      if (config.path === '/Home') return htmlResponse(profileHtml('Lisa Marie Simpson', '5/9/2016'))
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    await expect(switchProxyTarget(req, { id: CHILD_ID }))
      .rejects.toThrow(
        expect.objectContaining({
          message: expect.stringMatching(/^Proxy switch landed on the wrong patient: the portal is showing another record/),
          detailedMessage: expect.stringContaining("portal is showing 'Lisa Marie Simpson' (Lisa Simpson)"),
        }),
      )
  })

  it('accepts a switch when the same person is also listed as a record linked from another org', async () => {
    const OTHER_ORG_ID = 'WP-other-org'
    const linked = {
      ProxySubjectList: [
        { Id: SELF_ID, DisplayName: 'Homer (Springfield General)', LinkUrl: 'inside.asp', IsSelected: false, IsSelf: true },
        { Id: OTHER_ORG_ID, DisplayName: 'Marge (Shelbyville Clinic)', LinkUrl: `inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${OTHER_ORG_ID}`, IsSelected: false, IsSelf: false },
        { Id: CHILD_ID, DisplayName: 'Marge (Springfield General)', LinkUrl: `inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}`, IsSelected: true, IsSelf: false },
      ],
    }
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse(linked)
      if (config.url?.includes('switchcontext')) {
        return new Response('', { status: 302, headers: { Location: '/MyChart/Home' } })
      }
      if (config.url?.endsWith('/MyChart/Home')) return htmlResponse('ok')
      if (config.path === '/Home') return htmlResponse(profileHtml('Marge Simpson', '3/19/1980'))
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const result = await switchProxyTarget(req, { id: CHILD_ID })
    expect(result.target.id).toBe(CHILD_ID)
    expect(result.verifiedProfileName).toBe('Marge Simpson')
  })

  it('errors instead of falling through when the redirect chain will not settle', async () => {
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) {
        return jsonResponse(proxySwitchPayload())
      }
      if (config.url) {
        // Endless redirect loop.
        return new Response('', { status: 302, headers: { Location: `/MyChart/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}` } })
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    await expect(switchProxyTarget(req, { id: CHILD_ID }))
      .rejects.toThrow(/redirect chain exceeded 5 hops/)
  })

  it('rejects ambiguous display names', async () => {
    const targets: ProxyTarget[] = [
      {
        id: CHILD_ID,
        displayName: 'Morgan Patient',
        isSelf: false,
        isSelected: false,
        selectionKnown: true,
        linkUrl: `/MyChart/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}`,
        source: 'proxy-switch-json',
      },
      {
        id: SIBLING_ID,
        displayName: 'Morgan Patient',
        isSelf: false,
        isSelected: false,
        selectionKnown: true,
        linkUrl: `/MyChart/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${SIBLING_ID}`,
        source: 'proxy-switch-json',
      },
    ]
    const req = requestWithMockedResponses(() => {
      throw new Error('should not make a network request')
    })

    await expect(switchProxyTarget(req, { displayName: 'Morgan Patient' }, { discoveredTargets: targets }))
      .rejects.toThrow(
        expect.objectContaining({
          message: 'More than one patient record has that displayName. Use its id instead.',
          detailedMessage: "Ambiguous proxy target displayName 'Morgan Patient'.",
        }),
      )
  })

  it('reports clearly when no discovered record is flagged as self', async () => {
    const targets: ProxyTarget[] = [
      {
        id: CHILD_ID,
        displayName: 'Casey Patient',
        isSelf: false,
        isSelected: true,
        selectionKnown: true,
        linkUrl: '/MyChart/inside.asp',
        source: 'proxy-switch-json',
      },
    ]
    const req = requestWithMockedResponses(() => {
      throw new Error('should not make a network request')
    })

    await expect(switchProxyTarget(req, { self: true }, { discoveredTargets: targets }))
      .rejects.toThrow(/Could not resolve the account holder's own record: 0 of 1/)
  })

  it('verifies the active proxy target against profile data', async () => {
    const proxyTargets: ProxyTarget[] = [
      {
        id: SELF_ID,
        displayName: 'Account Holder',
        isSelf: true,
        isSelected: false,
        selectionKnown: true,
        linkUrl: '/MyChart/inside.asp',
        source: 'home-html',
      },
      {
        id: CHILD_ID,
        displayName: 'Riley Patient',
        isSelf: false,
        isSelected: true,
        selectionKnown: true,
        linkUrl: `/MyChart/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${CHILD_ID}`,
        source: 'home-html',
      },
    ]
    const req = requestWithMockedResponses((config) => {
      if (config.path === '/Home') {
        return htmlResponse(profileHtml('Riley Patient', '5/6/2012'))
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const result = await verifyActiveProxyTarget(req, { proxyTargets })

    expect(result.profileName).toBe('Riley Patient')
    expect(result.profileDob).toBe('5/6/2012')
    expect(result.selectedTarget?.id).toBe(CHILD_ID)
    expect(result.selectionKnown).toBe(true)
  })

  it('reports selectionKnown false when no source could tell which record is active', async () => {
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) {
        return new Response('not found', { status: 404 })
      }
      if (config.path === '/Home') {
        return htmlResponse(`
          ${profileHtml('Taylor Patient', '7/8/2011')}
          <script>EpicPx.ReactContext.personalizations.proxySubjects.push({displayName:"Taylor Patient",id:{type:"INTERNAL",value:"${CHILD_ID}"}});</script>
        `)
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })

    const result = await verifyActiveProxyTarget(req)

    expect(result.selectionKnown).toBe(false)
    expect(result.selectedTarget).toBeNull()
  })
})

describe('compareProfileNames', () => {
  it('ignores an org suffix on a linked-account label', () => {
    expect(compareProfileNames('Bart (Springfield General)', 'Bart Simpson')).toBe('match')
    expect(compareProfileNames('Maggie (Springfield/Shelbyville)', 'Maggie Simpson')).toBe('match')
    expect(compareProfileNames('Bart (Springfield General)', 'Maggie Simpson')).toBe('mismatch')
  })

  it('accepts the same person written with more or fewer name parts', () => {
    expect(compareProfileNames('Homer Simpson', 'Homer Jay Simpson')).toBe('match')
    expect(compareProfileNames('Homer J. Simpson', 'Homer Simpson')).toBe('match')
    expect(compareProfileNames('Homer Simpson Jr.', 'Homer Simpson')).toBe('match')
    expect(compareProfileNames('Simpson, Homer Jay', 'Homer Jay Simpson')).toBe('match')
  })

  it('accepts a short form of the given name', () => {
    // The proxy list says "Bart Simpson"; the profile page says the legal name.
    expect(compareProfileNames('Bart Simpson', 'Bartholomew JoJo Simpson')).toBe('match')
    expect(compareProfileNames('Dan Patient', 'Daniel Patient')).toBe('match')
  })

  it('flags a genuinely different person', () => {
    expect(compareProfileNames('Casey Patient', 'Morgan Different')).toBe('mismatch')
    expect(compareProfileNames('Bart Simpson', 'Homer Flanders')).toBe('mismatch')
  })

  it('withholds judgement between relatives sharing a surname', () => {
    // Could be a sibling, could be a nickname this function can't expand.
    // switchProxyTarget resolves it by checking the other known records.
    expect(compareProfileNames('Bart Simpson', 'Lisa Simpson')).toBe('unknown')
    expect(compareProfileNames('Peggy Patient', 'Margaret Patient')).toBe('unknown')
  })

  it('has no opinion when a name is missing or is a generic self label', () => {
    expect(compareProfileNames('', 'Homer Simpson')).toBe('unknown')
    expect(compareProfileNames('Homer Simpson', '')).toBe('unknown')
    expect(compareProfileNames('Me', 'Homer Simpson')).toBe('unknown')
    expect(compareProfileNames('Myself', 'Homer Simpson')).toBe('unknown')
  })
})

function target(over: Partial<ProxyTarget> & { id: string; displayName: string }): ProxyTarget {
  return {
    isSelf: false,
    isSelected: false,
    selectionKnown: true,
    linkUrl: '/MyChart/inside.asp',
    source: 'proxy-switch-json',
    ...over,
  }
}

const FAMILY: ProxyTarget[] = [
  target({ id: SELF_ID, displayName: 'Homer Jay Simpson', isSelf: true, isSelected: true }),
  target({ id: CHILD_ID, displayName: 'Bart Simpson' }),
  target({ id: SIBLING_ID, displayName: 'Lisa Simpson' }),
]

describe('findProxyTarget', () => {
  it('matches a full display name, case-insensitively', () => {
    expect(findProxyTarget(FAMILY, 'Bart Simpson').id).toBe(CHILD_ID)
    expect(findProxyTarget(FAMILY, 'bart simpson').id).toBe(CHILD_ID)
  })

  it('matches an unambiguous partial name', () => {
    expect(findProxyTarget(FAMILY, 'bart').id).toBe(CHILD_ID)
    expect(findProxyTarget(FAMILY, 'Lisa').id).toBe(SIBLING_ID)
  })

  it('matches an exact id', () => {
    expect(findProxyTarget(FAMILY, CHILD_ID).id).toBe(CHILD_ID)
  })

  it('resolves self aliases without needing the id', () => {
    for (const alias of ['me', 'self', 'myself', 'Account Holder']) {
      expect(findProxyTarget(FAMILY, alias).isSelf).toBe(true)
    }
  })

  it('treats the only reachable record as the account holder even if unflagged', () => {
    // Guards a regression risk for people who don't use this feature at all:
    // the HTML/script discovery surfaces are inferred, so a single-record
    // account whose markup we misparse (no isSelf flag) must still resolve
    // rather than locking the CLI out of an ordinary scrape.
    const solo: ProxyTarget[] = [target({ id: 'WP-ONLYONE', displayName: 'Solo Patient' })]
    expect(findProxyTarget(solo, 'me').id).toBe('WP-ONLYONE')
  })

  it('still refuses when several records exist and none is flagged as self', () => {
    const unflagged: ProxyTarget[] = [
      target({ id: 'WP-A', displayName: 'Alex Patient' }),
      target({ id: 'WP-B', displayName: 'Blake Patient' }),
    ]
    expect(() => findProxyTarget(unflagged, 'me')).toThrow(/Could not identify the account holder/)
  })

  it('refuses to guess when a query matches several records', () => {
    // Every Simpson matches. Picking one would be picking a patient at random.
    expect(() => findProxyTarget(FAMILY, 'Simpson')).toThrow(/matches 3 patient records/)
  })

  it('lists the options in the detailed message, naming nobody in the message, when nothing matches', () => {
    expect(() => findProxyTarget(FAMILY, 'Nelson')).toThrow(
      expect.objectContaining({
        message: 'No patient record matches that name. list_proxy_targets lists every record this account can access.',
        detailedMessage: expect.stringMatching(/^No patient record matches 'Nelson'\. Available: /),
      }),
    )
  })

  it('prefers an exact id over a name that would be ambiguous', () => {
    const collide: ProxyTarget[] = [
      target({ id: 'WP-AAA', displayName: 'Sam Patient' }),
      target({ id: 'WP-BBB', displayName: 'Sam Patient' }),
    ]
    expect(() => findProxyTarget(collide, 'Sam Patient')).toThrow(/more than one patient record/)
    expect(findProxyTarget(collide, 'WP-BBB').id).toBe('WP-BBB')
  })
})

describe('withProxyTarget', () => {
  function familyRequest(activeId: string) {
    const state = { activeId }
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) {
        return jsonResponse({
          ProxySubjectList: FAMILY.map(t => ({
            Id: t.id,
            DisplayName: t.displayName,
            LinkUrl: t.isSelf ? 'inside.asp' : `inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${t.id}`,
            IsSelected: t.id === state.activeId,
            IsSelf: t.isSelf,
          })),
        })
      }
      if (config.url?.includes('switchcontext')) {
        state.activeId = decodeURIComponent(config.url.split('eid=')[1]!)
        return new Response('', { status: 302, headers: { Location: '/MyChart/Home' } })
      }
      if (config.url?.endsWith('/MyChart/inside.asp')) {
        state.activeId = SELF_ID
        return new Response('', { status: 302, headers: { Location: '/MyChart/Home' } })
      }
      if (config.url?.endsWith('/MyChart/Home')) return htmlResponse('ok')
      if (config.path === '/Home') {
        const name = FAMILY.find(t => t.id === state.activeId)!.displayName
        return htmlResponse(profileHtml(name, '1/1/2010'))
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })
    return { req, state }
  }

  it('switches to the named patient before running the operation', async () => {
    const { req, state } = familyRequest(SELF_ID)
    const seen = await withProxyTarget(req, 'Bart', async () => state.activeId)
    expect(seen).toBe(CHILD_ID)
  })

  it('targets the account holder when no patient is named', async () => {
    // Not "whoever the session was already on" — that is the stale-context bug.
    const { req, state } = familyRequest(CHILD_ID)
    const seen = await withProxyTarget(req, undefined, async () => state.activeId)
    expect(seen).toBe(SELF_ID)
  })

  it('skips the switch when the portal already reports the wanted record', async () => {
    const { req, state } = familyRequest(CHILD_ID)
    let switches = 0
    const original = req.makeRequest.bind(req)
    req.makeRequest = ((config: RequestConfig) => {
      if (config.url?.includes('switchcontext')) switches += 1
      return original.call(req, config)
    })

    await withProxyTarget(req, 'Bart Simpson', async () => state.activeId)
    expect(switches).toBe(0)
  })

  it('runs unchanged on an account with no proxy access', async () => {
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse({ ProxySubjectList: [] })
      if (config.path === '/Home') return htmlResponse(profileHtml('Solo Patient'))
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })
    expect(await withProxyTarget(req, undefined, async () => 'ran')).toBe('ran')
  })

  it('refuses to silently ignore a patient on a single-record account', async () => {
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse({ ProxySubjectList: [] })
      if (config.path === '/Home') return htmlResponse(profileHtml('Solo Patient'))
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })
    await expect(withProxyTarget(req, 'Bart', async () => 'ran'))
      .rejects.toThrow(/access to only one patient record/)
  })
})

describe('checkProxyContext', () => {
  function payload(activeId: string, opts?: { reportSelection?: boolean }) {
    const reportSelection = opts?.reportSelection ?? true
    return {
      ProxySubjectList: FAMILY.map(t => ({
        Id: t.id,
        DisplayName: t.displayName,
        LinkUrl: t.isSelf ? 'inside.asp' : `inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${t.id}`,
        IsSelected: reportSelection ? t.id === activeId : false,
        IsSelf: t.isSelf,
      })),
    }
  }

  function req(activeId: string, opts?: { reportSelection?: boolean; profileName?: string }) {
    return requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse(payload(activeId, opts))
      if (config.path === '/Home') {
        const fallback = FAMILY.find(t => t.id === activeId)!.displayName
        return htmlResponse(profileHtml(opts?.profileName ?? fallback, '1/1/2010'))
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })
  }

  it('reports active when the portal is already on the wanted patient', async () => {
    const check = await checkProxyContext(req(CHILD_ID), 'Bart')
    expect(check.active).toBe(true)
    expect(check.current?.id).toBe(CHILD_ID)
    expect(check.determinedBy).toBe('selection-flag')
  })

  it('reports the mismatch without changing anything', async () => {
    const r = req(CHILD_ID)
    const check = await checkProxyContext(r, 'me')
    expect(check.active).toBe(false)
    expect(check.current?.displayName).toBe('Bart Simpson')
    expect(check.wanted?.isSelf).toBe(true)
    // Read-only: no switch URL was ever requested.
    const calls = (r.makeRequest as unknown as { mock: { calls: unknown[][] } }).mock.calls
    expect(JSON.stringify(calls)).not.toContain('switchcontext')
  })

  it('defaults to asking about the account holder', async () => {
    const check = await checkProxyContext(req(SELF_ID))
    expect(check.wanted?.isSelf).toBe(true)
    expect(check.active).toBe(true)
  })

  it('falls back to the profile name when the portal reports no selection', async () => {
    const check = await checkProxyContext(
      req(CHILD_ID, { reportSelection: false, profileName: 'Bartholomew JoJo Simpson' }),
      'Bart',
    )
    expect(check.determinedBy).toBe('profile-name')
    expect(check.active).toBe(true)
    expect(check.current?.id).toBe(CHILD_ID)
  })

  it('refuses to claim a state it could not determine', async () => {
    const check = await checkProxyContext(
      req(CHILD_ID, { reportSelection: false, profileName: 'Someone Unrelated' }),
      'Bart',
    )
    expect(check.determinedBy).toBe('unknown')
    expect(check.active).toBe(false)
    expect(check.current).toBeNull()
  })

  it('treats a single-record account as always satisfied', async () => {
    const r = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse({ ProxySubjectList: [] })
      // An empty list sends discovery on to the HTML fallbacks, which find
      // nothing either — that's what "no proxy access" looks like.
      if (config.path === '/Home') return htmlResponse(profileHtml('Solo Patient'))
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })
    const check = await checkProxyContext(r)
    expect(check.active).toBe(true)
    expect(check.wanted).toBeNull()
  })

  describe('isOnAccountHolder', () => {
    it('true on the account holder\'s own record', async () => {
      expect(await isOnAccountHolder(req(SELF_ID))).toBe(true)
    })

    it('false on a family member\'s record', async () => {
      expect(await isOnAccountHolder(req(CHILD_ID))).toBe(false)
    })

    it('true by the profile name when the portal reports no selection', async () => {
      expect(await isOnAccountHolder(req(SELF_ID, { reportSelection: false }))).toBe(true)
    })

    it('null when the portal can\'t tell which record is active', async () => {
      expect(await isOnAccountHolder(req(CHILD_ID, { reportSelection: false, profileName: 'Someone Unrelated' }))).toBeNull()
    })

    it('true on an account that reaches no other record', async () => {
      const r = requestWithMockedResponses((config) => {
        if (config.path?.startsWith('/ProxySwitch')) return jsonResponse({ ProxySubjectList: [] })
        if (config.path === '/Home') return htmlResponse(profileHtml('Solo Patient'))
        throw new Error(`Unexpected request ${JSON.stringify(config)}`)
      })
      expect(await isOnAccountHolder(r)).toBe(true)
    })
  })
})

describe('ensureAccountOwnerIsSelected', () => {
  /** A family account whose /ProxySwitch and /Home both follow the active record, as a real portal's do. */
  function family(start: string, opts?: { switchLandsOn?: string }) {
    let activeId = start
    const switched: string[] = []
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse(proxySwitchPayload(activeId))
      if (config.url?.includes('/MyChart/inside.asp')) {
        switched.push(config.url)
        activeId = opts?.switchLandsOn ?? SELF_ID
        return new Response('', { status: 302, headers: { Location: '/MyChart/Home' } })
      }
      if (config.url?.endsWith('/MyChart/Home')) return htmlResponse('ok')
      if (config.path === '/Home') {
        const name = proxySwitchPayload(activeId).ProxySubjectList.find((t) => t.Id === activeId)!.DisplayName
        return htmlResponse(profileHtml(name, '1/1/1980'))
      }
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })
    return { req, switched }
  }

  it('returns without switching when the account holder\'s record is active', async () => {
    const { req, switched } = family(SELF_ID)
    await ensureAccountOwnerIsSelected(req)
    expect(switched).toEqual([])
  })

  it('switches back to the account holder when a family member\'s record is active', async () => {
    const { req, switched } = family(CHILD_ID)
    await ensureAccountOwnerIsSelected(req)
    expect(switched).toEqual(['https://mychart.example.org/MyChart/inside.asp'])
    expect(await isOnAccountHolder(req)).toBe(true)
  })

  it('throws MYCHART_ACCOUNT_OWNER_NOT_SELECTED when the switch back lands elsewhere', async () => {
    const { req } = family(CHILD_ID, { switchLandsOn: CHILD_ID })
    const err = (await ensureAccountOwnerIsSelected(req).then(() => null, (e: unknown) => e)) as { code?: string } | null
    expect(err?.code).toBe('MYCHART_ACCOUNT_OWNER_NOT_SELECTED')
  })

  it('returns on an account that reaches no other record', async () => {
    const req = requestWithMockedResponses((config) => {
      if (config.path?.startsWith('/ProxySwitch')) return jsonResponse({ ProxySubjectList: [] })
      if (config.path === '/Home') return htmlResponse(profileHtml('Solo Patient'))
      throw new Error(`Unexpected request ${JSON.stringify(config)}`)
    })
    await ensureAccountOwnerIsSelected(req)
  })
})
