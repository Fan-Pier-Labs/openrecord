// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect, mock } from 'bun:test'
import { fetchRequestedRecordsRaw, getRequestedRecords } from '../requestedRecords'
import { requestedRecordsProcessor, statusDescription, RELEASE_STATUS, releasesFrom } from '../requestedRecords.processor'
import { downloadRequestedRecord } from '../releaseDownload'
import { MyChartRequest } from '../../../core/myChartRequest'
import { MissingVerificationTokenError } from '../../../core/util'
import type { RawResponse } from '../../../core/rawResponse'
import { myChartErrorCode, type MyChartErrorCode } from '../../../../../shared/errorCodes'

type Reply = { body: string | Uint8Array; headers?: Record<string, string>; status?: number }

function mockRequest(replies: Reply[]) {
  const req = new MyChartRequest('mychart.example.com')
  req.firstPathPart = 'MyChart'
  let i = 0
  req.transport = mock(async () => {
    const r = replies[i++]
    if (!r) throw new Error(`no mock reply for request ${i}`)
    return new Response(r.body as BodyInit, {
      status: r.status ?? 200,
      headers: r.headers ?? { 'content-type': 'application/json' },
    })
  })
  return req
}

const TOKEN_PAGE = '<input name="__RequestVerificationToken" value="t" />'
const PAGE: Reply = { body: TOKEN_PAGE, headers: { 'content-type': 'text/html' } }

/** An available EHI export with a package behind it. */
const AVAILABLE = {
  releaseId: 'REL-1',
  documentId: 'DOC-1',
  packageName: 'Export.zip',
  title: '',
  description: 'Complete export',
  type: 'EHI',
  status: '2',
  requestDate: '11/01/2025',
  expireDateAndTime: '12/31/2026 11:59 PM',
  isDownloadable: true,
  isEncrypted: true,
  password: 'pw-1',
  recipient: '',
  requester: '',
}

const PENDING = { releaseId: 'REL-2', type: 'EHI', status: '1', requestDate: '12/01/2026', isDownloadable: false, expireDateAndTime: '' }
const EXPIRED = { releaseId: 'REL-3', type: '', status: '4', isDownloadable: false, expireDateAndTime: '04/13/2025 11:59 PM' }

const BODY = {
  pendingReleases: [PENDING],
  currentReleases: [AVAILABLE],
  pastReleases: [EXPIRED],
  isNotify: false,
  hideDownloadWarning: false,
}

function envelope(body: unknown): RawResponse {
  return {
    requests: [
      { path: '/api/requested-records/GetReleaseRecords', method: 'POST', requestBody: {}, status: 200, contentType: 'application/json', body },
    ],
  }
}

describe('fetchRequestedRecordsRaw', () => {
  it('throws rather than reporting no releases when the page has no token', async () => {
    await expect(fetchRequestedRecordsRaw(mockRequest([{ body: '<html></html>', headers: { 'content-type': 'text/html' } }])))
      .rejects.toBeInstanceOf(MissingVerificationTokenError)
  })

  it('records the activity page and the GetReleaseRecords POST', async () => {
    const raw = await fetchRequestedRecordsRaw(mockRequest([PAGE, { body: JSON.stringify(BODY) }]))
    expect(raw.requests.map((r) => `${r.method} ${r.path}`)).toEqual([
      'GET /app/requested-records',
      'POST /api/requested-records/GetReleaseRecords',
    ])
    expect(raw.requests[1]!.requestBody).toEqual({})
  })
})

describe('requestedRecordsProcessor', () => {
  it('keeps every field MyChart sent and names the status code', () => {
    const standard = requestedRecordsProcessor.standard(envelope(BODY))
    expect(standard.currentReleases[0]).toEqual({
      ...AVAILABLE,
      statusDescription: 'Available',
      isEhiExport: true,
      canDownload: true,
    })
  })

  it('reports an EHI export still being built as not downloadable', () => {
    const standard = requestedRecordsProcessor.standard(envelope(BODY))
    const pending = standard.pendingReleases[0]!
    expect(pending.statusDescription).toBe('Submitted')
    expect(pending.canDownload).toBe(false)
    expect(pending.isEhiExport).toBe(true)
  })

  it('needs an expiry as well as the flag, which is Epic’s own gate', () => {
    // A release flagged downloadable with no expiry is one Epic's page renders
    // without a link, so `canDownload` must not say otherwise.
    const standard = requestedRecordsProcessor.standard(
      envelope({ currentReleases: [{ ...AVAILABLE, expireDateAndTime: '' }] }),
    )
    expect(standard.currentReleases[0]!.isDownloadable).toBe(true)
    expect(standard.currentReleases[0]!.canDownload).toBe(false)
  })

  it('emits every field as null on a release with nothing in it', () => {
    const release = requestedRecordsProcessor.standard(envelope({ currentReleases: [{}] })).currentReleases[0]!
    expect(release.releaseId).toBeNull()
    expect(release.status).toBeNull()
    expect(release.statusDescription).toBeNull()
    expect(release.password).toBeNull()
    expect(release.isEhiExport).toBe(false)
    expect(release.canDownload).toBe(false)
  })

  it('reports an empty or missing envelope as three empty lists', () => {
    const standard = requestedRecordsProcessor.standard({ requests: [] })
    expect(standard.pendingReleases).toEqual([])
    expect(standard.currentReleases).toEqual([])
    expect(standard.pastReleases).toEqual([])
    expect(standard.isNotify).toBeNull()
  })

  it('names a status code it has never seen as null rather than guessing', () => {
    expect(statusDescription('99')).toBeNull()
    expect(statusDescription(null)).toBeNull()
    expect(Object.keys(RELEASE_STATUS)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9'])
  })

  it('keeps the password in concise, because the package cannot be opened without it', () => {
    const concise = requestedRecordsProcessor.concise(requestedRecordsProcessor.standard(envelope(BODY))) as {
      currentReleases: Array<{ password: string | null; releaseId: string | null }>
    }
    expect(concise.currentReleases[0]!.password).toBe('pw-1')
    expect(concise.currentReleases[0]!.releaseId).toBe('REL-1')
  })

  it('flattens all three lists for a lookup by id', () => {
    expect(releasesFrom(BODY).map((r) => r.releaseId)).toEqual(['REL-2', 'REL-1', 'REL-3'])
  })
})

describe('getRequestedRecords', () => {
  it('returns the standard object', async () => {
    const result = await getRequestedRecords(mockRequest([PAGE, { body: JSON.stringify(BODY) }]))
    expect(result.currentReleases[0]!.releaseId).toBe('REL-1')
  })
})

describe('downloadRequestedRecord', () => {
  const ZIP = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2, 3, 4])

  it('downloads the package the release names and reports its password', async () => {
    const req = mockRequest([
      PAGE,
      { body: JSON.stringify(BODY) },
      { body: ZIP, headers: { 'content-type': 'application/zip', 'content-disposition': 'attachment; filename="Export.zip"' } },
    ])
    const calls: string[] = []
    const transport = req.transport!
    req.transport = async (url, init) => {
      calls.push(String(url))
      return transport(url, init)
    }
    const file = await downloadRequestedRecord(req, 'REL-1')
    expect(file.fileName).toBe('Export.zip')
    expect(file.mimeType).toBe('application/zip')
    expect(file.bytes).toEqual(ZIP)
    expect(file.password).toBe('pw-1')
    expect(file.status).toBe('Available')
    // Epic's own link: all three parameters, taken from the release rather
    // than from the caller.
    expect(calls[2]).toContain('/Documents/Released/Download?releaseId=REL-1&docId=DOC-1&downloadedFileName=Export.zip')
  })

  it('says the export is still being prepared rather than failing blankly', async () => {
    const req = mockRequest([PAGE, { body: JSON.stringify(BODY) }])
    await expect(downloadRequestedRecord(req, 'REL-2')).rejects.toThrow(/still being prepared/)
  })

  it('says an expired release needs requesting again', async () => {
    const req = mockRequest([PAGE, { body: JSON.stringify(BODY) }])
    await expect(downloadRequestedRecord(req, 'REL-3')).rejects.toThrow(/Expired/)
  })

  it('lists the ids it does hold for an id it does not', async () => {
    const req = mockRequest([PAGE, { body: JSON.stringify(BODY) }])
    await expect(downloadRequestedRecord(req, 'REL-NOPE')).rejects.toThrow(/lists no record release REL-NOPE/)
  })

  it('refuses an empty body rather than saving a zero-byte package', async () => {
    const req = mockRequest([
      PAGE,
      { body: JSON.stringify(BODY) },
      { body: new Uint8Array(), headers: {} },
    ])
    await expect(downloadRequestedRecord(req, 'REL-1')).rejects.toThrow(/an empty body/)
  })

  it('refuses a web page where the package should be', async () => {
    const req = mockRequest([
      PAGE,
      { body: JSON.stringify(BODY) },
      { body: '<html><head><title>MyChart - Oops!</title></head></html>', headers: { 'content-type': 'text/html' } },
    ])
    await expect(downloadRequestedRecord(req, 'REL-1')).rejects.toThrow(/a web page instead of the package/)
  })

  it('tells the three refusals apart by code, so no caller has to read the wording', async () => {
    const cases: [string, Reply[], MyChartErrorCode][] = [
      ['REL-NOPE', [], 'MYCHART_NO_SUCH_DOCUMENT'],
      ['REL-2', [], 'MYCHART_DOCUMENT_NOT_RELEASED'],
      ['REL-1', [{ body: new Uint8Array(), headers: {} }], 'MYCHART_DOWNLOAD_FAILED'],
    ]
    for (const [releaseId, extra, code] of cases) {
      const req = mockRequest([PAGE, { body: JSON.stringify(BODY) }, ...extra])
      const error = await downloadRequestedRecord(req, releaseId).then(() => null, (e: unknown) => e)
      expect(myChartErrorCode(error)).toBe(code)
    }
  })
})
