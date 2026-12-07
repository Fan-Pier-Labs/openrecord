// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect, mock } from 'bun:test'
import { requestEhiExport } from '../ehiExportRequest'
import { MyChartRequest } from '../../../core/myChartRequest'
import { detailedMessage } from '../../../../../shared/detailedError'
import { myChartErrorCode, type MyChartErrorCode } from '../../../../../shared/errorCodes'

type Reply = { body: string; headers?: Record<string, string>; status?: number }

const TOKEN_PAGE: Reply = {
  body: '<input name="__RequestVerificationToken" value="t" />',
  headers: { 'content-type': 'text/html' },
}

function jsonReply(body: unknown): Reply {
  return { body: JSON.stringify(body), headers: { 'content-type': 'application/json' } }
}

/** What a client would show: the detailed message, which is where the list of templates goes. */
async function rejection(promise: Promise<unknown>): Promise<string> {
  try {
    await promise
  } catch (error) {
    return detailedMessage(error)
  }
  throw new Error('expected a rejection')
}

/** Records every request so the exchange, not just the answer, can be asserted. */
function mockRequest(replies: Reply[]) {
  const req = new MyChartRequest('mychart.example.com')
  req.firstPathPart = 'MyChart'
  const sent: Array<{ url: string; body: unknown }> = []
  let i = 0
  req.transport = mock(async (url: string | URL, init?: RequestInit) => {
    const reply = replies[i++]
    if (!reply) throw new Error(`no mock reply for request ${i}: ${String(url)}`)
    const raw = init?.body
    sent.push({ url: String(url), body: typeof raw === 'string' ? JSON.parse(raw) : undefined })
    return new Response(reply.body, {
      status: reply.status ?? 200,
      headers: reply.headers ?? { 'content-type': 'application/json' },
    })
  })
  return { req, sent }
}

const TEMPLATES = {
  isNoBuildEhie: false,
  existingEHIE: false,
  ehieTemplates: [{ id: 'T1', name: 'Full Health Record', description: 'Everything' }],
}

const LEGAL = { legalText: '<p>You authorize the release of your information.</p>' }

const CREATED = {
  releaseId: 'REL-NEW',
  type: 'EHI',
  status: '1',
  requestDate: '12/07/2026',
  isDownloadable: false,
  expireDateAndTime: '',
}

/** The six replies a successful submit consumes, in order. */
function happyPath(after: unknown[] = [CREATED]) {
  return [
    TOKEN_PAGE,
    jsonReply({ pendingReleases: [], currentReleases: [], pastReleases: [] }),
    TOKEN_PAGE,
    jsonReply(TEMPLATES),
    jsonReply(LEGAL),
    jsonReply({ success: true }),
    TOKEN_PAGE,
    jsonReply({ pendingReleases: after, currentReleases: [], pastReleases: [] }),
  ]
}

describe('requestEhiExport', () => {
  it('sends Epic’s own body and reports the release the request became', async () => {
    const { req, sent } = mockRequest(happyPath())
    const result = await requestEhiExport(req, { comment: 'please include imaging' })

    const create = sent.find((s) => s.url.includes('CreateROIRelease'))!
    expect(create.body).toEqual({
      patientComment: 'please include imaging',
      isNoBuildEhie: false,
      templateID: 'T1',
      isEhie: true,
    })
    expect(result.submitted).toBe(true)
    expect(result.templateId).toBe('T1')
    expect(result.templateName).toBe('Full Health Record')
    expect(result.release.releaseId).toBe('REL-NEW')
    expect(result.release.statusDescription).toBe('Submitted')
    expect(result.legalText).toBe(LEGAL.legalText)
  })

  it('reads the activity before and after, which is how the write is confirmed', async () => {
    const { req, sent } = mockRequest(happyPath())
    await requestEhiExport(req)
    const reads = sent.filter((s) => s.url.includes('GetReleaseRecords'))
    expect(reads).toHaveLength(2)
    // The consent text is fetched before the submit, as Epic's page does.
    const order = sent.map((s) => s.url.split('/').pop()!.split('?')[0]!)
    expect(order.indexOf('GetEHIELegalText')).toBeLessThan(order.indexOf('CreateROIRelease'))
  })

  it('sends the page nonce Epic sends with the consent text', async () => {
    const { req, sent } = mockRequest(happyPath())
    await requestEhiExport(req)
    expect(sent.find((s) => s.url.includes('GetEHIELegalText'))!.body).toEqual({ templateID: 'T1', PageNonce: '' })
  })

  it('throws, rather than reporting success, when no new release appeared', async () => {
    // What an instance that answered 200 and ignored the request looks like.
    // Reporting this as submitted is the whole failure mode this guards.
    const { req } = mockRequest(happyPath([]))
    await expect(requestEhiExport(req)).rejects.toThrow(/listed no such request/)
  })

  it('does not mistake a release that was already there for the new one', async () => {
    const existing = { releaseId: 'REL-OLD', type: '', status: '4', isDownloadable: false, expireDateAndTime: 'x' }
    const replies = happyPath([existing, CREATED])
    replies[1] = jsonReply({ pendingReleases: [], currentReleases: [], pastReleases: [existing] })
    const { req } = mockRequest(replies)
    expect((await requestEhiExport(req)).release.releaseId).toBe('REL-NEW')
  })

  it('refuses when the record already has an export on file, before submitting anything', async () => {
    const { req, sent } = mockRequest([
      TOKEN_PAGE,
      jsonReply({ pendingReleases: [], currentReleases: [], pastReleases: [] }),
      TOKEN_PAGE,
      jsonReply({ ...TEMPLATES, existingEHIE: true }),
    ])
    await expect(requestEhiExport(req)).rejects.toThrow(/already has an EHI export request/)
    expect(sent.some((s) => s.url.includes('CreateROIRelease'))).toBe(false)
  })

  it('names the templates on offer when more than one exists and none was chosen', async () => {
    const { req } = mockRequest([
      TOKEN_PAGE,
      jsonReply({ pendingReleases: [], currentReleases: [], pastReleases: [] }),
      TOKEN_PAGE,
      jsonReply({ ...TEMPLATES, ehieTemplates: [{ id: 'T1', name: 'A' }, { id: 'T2', name: 'B' }] }),
    ])
    expect(await rejection(requestEhiExport(req))).toContain('T1 (A), T2 (B)')
  })

  it('refuses a template id the instance does not offer', async () => {
    const { req } = mockRequest([
      TOKEN_PAGE,
      jsonReply({ pendingReleases: [], currentReleases: [], pastReleases: [] }),
      TOKEN_PAGE,
      jsonReply(TEMPLATES),
    ])
    expect(await rejection(requestEhiExport(req, { templateId: 'T9' }))).toContain('no EHI export template T9')
  })

  it('says so plainly when the instance offers no export at all', async () => {
    const { req } = mockRequest([
      TOKEN_PAGE,
      jsonReply({ pendingReleases: [], currentReleases: [], pastReleases: [] }),
      TOKEN_PAGE,
      jsonReply({ isNoBuildEhie: false, existingEHIE: false, ehieTemplates: [] }),
    ])
    await expect(requestEhiExport(req)).rejects.toThrow(/offers no EHI export/)
  })

  it('submits an empty templateID on a no-build instance, as Epic does', async () => {
    const replies = happyPath()
    replies[3] = jsonReply({ isNoBuildEhie: true, existingEHIE: false, ehieTemplates: [] })
    const { req, sent } = mockRequest(replies)
    const result = await requestEhiExport(req)
    expect(sent.find((s) => s.url.includes('CreateROIRelease'))!.body).toEqual({
      patientComment: '',
      isNoBuildEhie: true,
      templateID: '',
      isEhie: true,
    })
    expect(result.templateId).toBeNull()
  })

  it('refuses a template id on a no-build instance rather than sending one it ignores', async () => {
    const replies = happyPath()
    replies[3] = jsonReply({ isNoBuildEhie: true, existingEHIE: false, ehieTemplates: [] })
    const { req } = mockRequest(replies)
    await expect(requestEhiExport(req, { templateId: 'T1' })).rejects.toThrow(/no EHI export templates to choose between/)
  })

  it('gives each refusal its own code, so a caller branches on the cause not the wording', async () => {
    const noBuild = happyPath()
    noBuild[3] = jsonReply({ isNoBuildEhie: true, existingEHIE: false, ehieTemplates: [] })
    const templates = (body: unknown): Reply[] => [
      TOKEN_PAGE,
      jsonReply({ pendingReleases: [], currentReleases: [], pastReleases: [] }),
      TOKEN_PAGE,
      jsonReply(body),
    ]
    const cases: [Reply[], { templateId?: string }, MyChartErrorCode][] = [
      [templates({ ...TEMPLATES, existingEHIE: true }), {}, 'MYCHART_EHI_EXPORT_ALREADY_REQUESTED'],
      [templates({ isNoBuildEhie: false, existingEHIE: false, ehieTemplates: [] }), {}, 'MYCHART_EHI_EXPORT_UNAVAILABLE'],
      [templates(TEMPLATES), { templateId: 'T9' }, 'MYCHART_NO_SUCH_EHI_TEMPLATE'],
      [noBuild, { templateId: 'T1' }, 'MYCHART_NO_SUCH_EHI_TEMPLATE'],
      [happyPath([]), {}, 'MYCHART_WRITE_NOT_CONFIRMED'],
    ]
    for (const [replies, options, code] of cases) {
      const { req } = mockRequest(replies)
      const error = await requestEhiExport(req, options).then(() => null, (e: unknown) => e)
      expect(myChartErrorCode(error)).toBe(code)
    }
  })
})
