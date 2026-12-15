// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect, mock } from 'bun:test'
import { requestEhiExport } from '../ehiExportRequest'
import { MyChartRequest } from '../../../core/myChartRequest'
import { myChartErrorCode, type MyChartErrorCode } from '../../../../../shared/errorCodes'

function mockRequest(bodies: string[]) {
  const req = new MyChartRequest('mychart.example.com')
  req.firstPathPart = 'MyChart'
  let i = 0
  req.transport = mock(async (url: string) => {
    const body = bodies[i++]
    if (body === undefined) throw new Error(`no mock reply for ${url}`)
    return new Response(body, { status: 200, headers: { 'content-type': 'application/json' } })
  })
  return req
}

const TOKEN_PAGE = '<input name="__RequestVerificationToken" value="t" />'

const TEMPLATES = {
  isNoBuildEhie: false,
  existingEHIE: false,
  ehieTemplates: [
    { id: 'T1', name: 'Full Health Record', description: 'Everything', hideAdditionalComments: false },
    { id: 'T2', name: 'Visits only', description: 'Encounters', hideAdditionalComments: false },
  ],
}
const ONE_TEMPLATE = { ...TEMPLATES, ehieTemplates: [TEMPLATES.ehieTemplates[0]] }

const releases = (ids: string[]) =>
  JSON.stringify({
    pendingReleases: ids.map((releaseId) => ({ releaseId, type: 'EHI', status: '8', documentId: '' })),
    currentReleases: [],
    pastReleases: [],
  })

/** The read before the submit, which every call makes first. */
const BEFORE = [TOKEN_PAGE, releases([])]

/**
 * A whole call: the before-read, the templates, the submit, and the after-read
 * that has to show a release the before-read did not.
 */
const call = (templates: unknown = ONE_TEMPLATE, answer = 'true', after = ['REL-NEW']) => [
  ...BEFORE,
  TOKEN_PAGE,
  JSON.stringify(templates),
  answer,
  TOKEN_PAGE,
  releases(after),
]

/** Stops before the submit: for the refusals that never post. */
const upToTemplates = (templates: unknown) => [...BEFORE, TOKEN_PAGE, JSON.stringify(templates)]

describe('requestEhiExport', () => {
  it('posts the body Epic’s own form posts, between two reads of Requested Records', async () => {
    const req = mockRequest(call(TEMPLATES))
    const { raw, result } = await requestEhiExport(req, { templateId: 'T2', comment: 'please include imaging' })
    // The envelope is this capability's own three calls; the two reads around
    // them are separate requests with separate envelopes.
    expect(raw.requests.map((r) => `${r.method} ${r.path}`)).toEqual([
      'GET /app/release-of-information',
      'POST /api/release-of-information/GetEHIETemplates',
      'POST /api/release-of-information/CreateROIRelease',
    ])
    expect(raw.requests[2]!.requestBody).toEqual({
      patientComment: 'please include imaging',
      isNoBuildEhie: false,
      templateID: 'T2',
      isEhie: true,
    })
    expect(result).toMatchObject({ templateID: 'T2', templateName: 'Visits only', accepted: true, response: true })
    expect(result.release.releaseId).toBe('REL-NEW')
  })

  it('reports the release the submit created, not the one that was already there', async () => {
    const req = mockRequest([
      TOKEN_PAGE,
      releases(['REL-OLD']),
      TOKEN_PAGE,
      JSON.stringify(ONE_TEMPLATE),
      'true',
      TOKEN_PAGE,
      releases(['REL-OLD', 'REL-NEW']),
    ])
    expect((await requestEhiExport(req)).result.release.releaseId).toBe('REL-NEW')
  })

  it('throws rather than reporting a submission MyChart did not file', async () => {
    // The failure that withdrew request_refill: a 200 that did nothing. Epic
    // answers a bare `true` either way, so only the read-back tells them apart.
    const req = mockRequest(call(ONE_TEMPLATE, 'true', []))
    await expect(requestEhiExport(req)).rejects.toThrow(/listed no new request/)
  })

  it('takes the only template without being told, when there is only one', async () => {
    const req = mockRequest(call(ONE_TEMPLATE))
    const { raw } = await requestEhiExport(req)
    expect(raw.requests[2]!.requestBody).toMatchObject({ templateID: 'T1', patientComment: '' })
  })

  it('refuses to choose when the instance offers more than one', async () => {
    // Epic's form preselects the first, but a person reading it sees the rest.
    const req = mockRequest(upToTemplates(TEMPLATES))
    await expect(requestEhiExport(req)).rejects.toThrow(/has to say which/)
  })

  it('names what it offers, so the caller can answer the refusal', async () => {
    const req = mockRequest(upToTemplates(TEMPLATES))
    await expect(requestEhiExport(req)).rejects.toThrow(/T1 \(Full Health Record\), T2 \(Visits only\)/)
  })

  it('submits nothing for a template id the instance does not offer', async () => {
    const req = mockRequest(upToTemplates(TEMPLATES))
    await expect(requestEhiExport(req, { templateId: 'T9' })).rejects.toThrow(/no EHI export template with id T9/)
  })

  it('submits nothing when MyChart already holds a request', async () => {
    const req = mockRequest(upToTemplates({ ...TEMPLATES, existingEHIE: true }))
    await expect(requestEhiExport(req)).rejects.toThrow(/already holds an EHI export request/)
  })

  it('submits nothing when the instance offers no export at all', async () => {
    const req = mockRequest(upToTemplates({ isNoBuildEhie: false, existingEHIE: false, ehieTemplates: [] }))
    await expect(requestEhiExport(req)).rejects.toThrow(/offers no EHI export template/)
  })

  it('sends an empty templateID on a no-build instance, as the form does', async () => {
    const noBuild = { isNoBuildEhie: true, existingEHIE: false, ehieTemplates: [] }
    const req = mockRequest(call(noBuild))
    const { raw, result } = await requestEhiExport(req, { comment: 'hi' })
    expect(raw.requests[2]!.requestBody).toEqual({ patientComment: 'hi', isNoBuildEhie: true, templateID: '', isEhie: true })
    expect(result).toMatchObject({ isNoBuildEhie: true, templateID: '', templateName: '' })
  })

  it('refuses a template_id on a no-build instance instead of dropping it', async () => {
    const noBuild = { isNoBuildEhie: true, existingEHIE: false, ehieTemplates: [] }
    const req = mockRequest(upToTemplates(noBuild))
    await expect(requestEhiExport(req, { templateId: 'T1' })).rejects.toThrow(/no EHI export templates to choose between/)
  })

  it('reports a falsy answer as not accepted, when the release landed anyway', async () => {
    // `accepted` stays Epic's own truthiness read; the release is the proof.
    expect((await requestEhiExport(mockRequest(call(ONE_TEMPLATE, 'false')))).result.accepted).toBe(false)
  })

  it('gives each refusal its own code, so a caller branches on the cause not the wording', async () => {
    const cases: [string[], { templateId?: string }, MyChartErrorCode][] = [
      [upToTemplates({ ...TEMPLATES, existingEHIE: true }), {}, 'MYCHART_EHI_EXPORT_EXISTS'],
      [upToTemplates({ isNoBuildEhie: false, existingEHIE: false, ehieTemplates: [] }), {}, 'MYCHART_EHI_EXPORT_UNAVAILABLE'],
      [upToTemplates(TEMPLATES), {}, 'MYCHART_NO_SUCH_EHI_TEMPLATE'],
      [upToTemplates(TEMPLATES), { templateId: 'T9' }, 'MYCHART_NO_SUCH_EHI_TEMPLATE'],
      [call(ONE_TEMPLATE, 'true', []), {}, 'MYCHART_WRITE_NOT_CONFIRMED'],
    ]
    for (const [bodies, options, code] of cases) {
      const error = await requestEhiExport(mockRequest(bodies), options).then(
        () => null,
        (e: unknown) => e,
      )
      expect(myChartErrorCode(error)).toBe(code)
    }
  })
})
