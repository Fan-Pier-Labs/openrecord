// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect, mock } from 'bun:test'
import { requestEhiExport } from '../ehiExportRequest'
import { MyChartRequest } from '../../../core/myChartRequest'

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

const templatePage = (templates: unknown = TEMPLATES) => [TOKEN_PAGE, JSON.stringify(templates)]

describe('requestEhiExport', () => {
  it('posts the body Epic’s own form posts', async () => {
    const req = mockRequest([...templatePage(), 'true'])
    const { raw, result } = await requestEhiExport(req, { templateId: 'T2', comment: 'please include imaging' })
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
    expect(result.confirmWith).toContain('get_requested_records')
  })

  it('takes the template Epic’s form preselects when none is named', async () => {
    const req = mockRequest([...templatePage(), 'true'])
    const { raw } = await requestEhiExport(req)
    expect(raw.requests[2]!.requestBody).toMatchObject({ templateID: 'T1', patientComment: '' })
  })

  it('submits nothing for a template id the instance does not offer', async () => {
    const req = mockRequest(templatePage())
    await expect(requestEhiExport(req, { templateId: 'T9' })).rejects.toThrow(/no EHI export template with id T9/)
  })

  it('submits nothing when MyChart already holds a request', async () => {
    const req = mockRequest(templatePage({ ...TEMPLATES, existingEHIE: true }))
    await expect(requestEhiExport(req)).rejects.toThrow(/already holds an EHI export request/)
  })

  it('submits nothing when the instance offers no export at all', async () => {
    const req = mockRequest(templatePage({ isNoBuildEhie: false, existingEHIE: false, ehieTemplates: [] }))
    await expect(requestEhiExport(req)).rejects.toThrow(/offers no EHI export template/)
  })

  it('sends an empty templateID on a no-build instance, as the form does', async () => {
    const req = mockRequest([...templatePage({ isNoBuildEhie: true, existingEHIE: false, ehieTemplates: [] }), 'true'])
    const { raw, result } = await requestEhiExport(req, { comment: 'hi' })
    expect(raw.requests[2]!.requestBody).toEqual({ patientComment: 'hi', isNoBuildEhie: true, templateID: '', isEhie: true })
    expect(result).toMatchObject({ isNoBuildEhie: true, templateID: '', templateName: '' })
  })

  it('reports a falsy answer as not accepted rather than as a submitted export', async () => {
    const req = mockRequest([...templatePage(), 'false'])
    expect((await requestEhiExport(req)).result.accepted).toBe(false)
  })
})
