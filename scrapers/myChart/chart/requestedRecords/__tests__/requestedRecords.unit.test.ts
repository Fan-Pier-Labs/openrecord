// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect, mock } from 'bun:test'
import { fetchRequestedRecordsRaw, getRequestedRecords, requestedRecordsProcessor, isAvailable } from '../requestedRecords'
import { downloadRequestedRecord } from '../recordDownload'
import { MyChartRequest } from '../../../core/myChartRequest'
import { MissingVerificationTokenError } from '../../../core/util'
import type { RawResponse } from '../../../core/rawResponse'

type Reply = { body: string | Uint8Array; headers?: Record<string, string> }

function mockRequest(replies: Reply[]) {
  const req = new MyChartRequest('mychart.example.com')
  req.firstPathPart = 'MyChart'
  const seen: string[] = []
  let i = 0
  req.transport = mock(async (url: string) => {
    seen.push(url)
    const r = replies[i++]
    if (!r) throw new Error(`no mock reply for request ${i}: ${url}`)
    return new Response(r.body as BodyInit, { status: 200, headers: r.headers ?? { 'content-type': 'application/json' } })
  })
  return { req, seen }
}

const TOKEN_PAGE = '<input name="__RequestVerificationToken" value="t" />'

/** Shaped to `epic.px.client.requested-records.js` — see the folder README. */
const BODY = {
  pendingReleases: [
    // A real in-flight export: status 8, no documentId, and the three nulls.
    { releaseId: 'REL-2', documentId: '', packageName: 'Requested Record.zip', type: 'EHI', status: '8', requestDate: '02/01/2026', requester: '', recipient: '', expireDateAndTime: null, isEncrypted: false, password: '', isDownloadable: null, title: null, description: 'Complete export' },
  ],
  currentReleases: [
    // A real available package reports isDownloadable as null, not true.
    { releaseId: 'REL-1', documentId: 'DOC-1', packageName: 'EHI Export.zip', type: 'EHI', status: '2', requestDate: '01/14/2026', requester: 'Pat', recipient: '', expireDateAndTime: '02/13/2026 11:59 PM', isEncrypted: true, password: 'KX7F2QJ9', isDownloadable: null, title: null, description: 'Complete export' },
  ],
  pastReleases: [
    { releaseId: 'REL-0', documentId: 'DOC-0', packageName: 'Old.zip', type: 'VDT', status: '4', requestDate: '09/02/2025', requester: '', recipient: '', expireDateAndTime: '', isEncrypted: false, password: '', isDownloadable: false, title: '', description: '' },
  ],
  isNotify: false,
  hideDownloadWarning: false,
}

function envelope(body: unknown): RawResponse {
  return { requests: [{ path: '/api/requested-records/GetReleaseRecords', method: 'POST', requestBody: {}, status: 200, contentType: 'application/json', body }] }
}

describe('fetchRequestedRecordsRaw', () => {
  it('throws rather than returning no releases when the page has no token', async () => {
    const { req } = mockRequest([{ body: '<html></html>' }])
    await expect(fetchRequestedRecordsRaw(req)).rejects.toBeInstanceOf(MissingVerificationTokenError)
  })

  it('records the page and the GetReleaseRecords POST', async () => {
    const { req } = mockRequest([{ body: TOKEN_PAGE }, { body: JSON.stringify(BODY) }])
    const raw = await fetchRequestedRecordsRaw(req)
    expect(raw.requests.map((r) => `${r.method} ${r.path}`)).toEqual([
      'GET /app/requested-records',
      'POST /api/requested-records/GetReleaseRecords',
    ])
    expect(raw.requests[1]!.requestBody).toEqual({})
  })
})

describe('requestedRecordsProcessor', () => {
  it('keeps the three lists and names each status digit', () => {
    const standard = requestedRecordsProcessor.standard(envelope(BODY))
    expect(standard.pendingReleases[0]!.statusName).toBe('InProgress')
    expect(standard.currentReleases[0]!.statusName).toBe('Available')
    expect(standard.pastReleases[0]!.statusName).toBe('Expired')
    expect(standard.currentReleases[0]!.password).toBe('KX7F2QJ9')
    expect(standard.isNotify).toBe(false)
  })

  it('leaves statusName null on a digit Epic has not defined', () => {
    const standard = requestedRecordsProcessor.standard(envelope({ currentReleases: [{ status: '42' }] }))
    expect(standard.currentReleases[0]!.status).toBe('42')
    expect(standard.currentReleases[0]!.statusName).toBeNull()
  })

  it('emits every field as null on a release with nothing in it', () => {
    const release = requestedRecordsProcessor.standard(envelope({ pendingReleases: [{}] })).pendingReleases[0]!
    expect(release).toEqual({
      releaseId: null, documentId: null, packageName: null, title: null, description: null,
      type: null, status: null, statusName: null, requestDate: null, requester: null,
      recipient: null, expireDateAndTime: null, isEncrypted: null, password: null, isDownloadable: null,
    })
  })

  it('reports a missing envelope as three empty lists', () => {
    const standard = requestedRecordsProcessor.standard({ requests: [] })
    expect([standard.pendingReleases, standard.currentReleases, standard.pastReleases]).toEqual([[], [], []])
  })

  it('keeps the package password out of concise', () => {
    const concise = requestedRecordsProcessor.concise(requestedRecordsProcessor.standard(envelope(BODY))) as {
      currentReleases: Array<Record<string, unknown>>
    }
    expect(concise.currentReleases[0]).toEqual({
      releaseId: 'REL-1', packageName: 'EHI Export.zip', type: 'EHI', statusName: 'Available',
      requestDate: '01/14/2026', expireDateAndTime: '02/13/2026 11:59 PM', isDownloadable: null, isEncrypted: true,
    })
  })
})

describe('isAvailable', () => {
  it('reads the documentId, because a real Available release reports isDownloadable as null', () => {
    // Observed on a real instance: status 2, an expiry a month out, a package
    // that downloads — and `isDownloadable: null`. Requiring `=== true` here
    // refused every real package.
    expect(isAvailable({ documentId: 'WP-doc', isDownloadable: null })).toBe(true)
    expect(isAvailable({ documentId: 'WP-doc', isDownloadable: true })).toBe(true)
  })

  it('has nothing to fetch without a documentId: the download URL is built from it', () => {
    expect(isAvailable({ documentId: '', isDownloadable: null })).toBe(false)
    expect(isAvailable({ documentId: null, isDownloadable: null })).toBe(false)
  })

  it('still honours an explicit refusal, which is not the same as saying nothing', () => {
    expect(isAvailable({ documentId: 'WP-doc', isDownloadable: false })).toBe(false)
  })
})

describe('getRequestedRecords', () => {
  it('returns the standard object', async () => {
    const { req } = mockRequest([{ body: TOKEN_PAGE }, { body: JSON.stringify(BODY) }])
    expect((await getRequestedRecords(req)).currentReleases[0]!.releaseId).toBe('REL-1')
  })
})

describe('downloadRequestedRecord', () => {
  const list = () => [{ body: TOKEN_PAGE }, { body: JSON.stringify(BODY) }]

  it('builds the download link from the row, not from the caller', async () => {
    const { req, seen } = mockRequest([
      ...list(),
      { body: new Uint8Array([80, 75, 3, 4]), headers: { 'content-type': 'application/zip', 'content-disposition': 'attachment; filename="EHI Export.zip"' } },
    ])
    const file = await downloadRequestedRecord(req, 'REL-1')
    expect(seen[2]).toBe(
      'https://mychart.example.com/MyChart/Documents/Released/Download?releaseId=REL-1&docId=DOC-1&downloadedFileName=EHI%20Export.zip',
    )
    expect(file).toMatchObject({ fileName: 'EHI Export.zip', mimeType: 'application/zip', releaseId: 'REL-1', password: 'KX7F2QJ9' })
    expect(file.bytes).toEqual(new Uint8Array([80, 75, 3, 4]))
  })

  it('refuses an id the record does not hold, and fetches nothing', async () => {
    const { req, seen } = mockRequest(list())
    await expect(downloadRequestedRecord(req, 'REL-9')).rejects.toThrow(/holds no release REL-9/)
    expect(seen).toHaveLength(2)
  })

  it('refuses a release that is still being prepared, naming the state', async () => {
    const { req } = mockRequest(list())
    await expect(downloadRequestedRecord(req, 'REL-2')).rejects.toThrow(/is InProgress and MyChart holds no file for it yet/)
  })

  it('refuses an expired release rather than downloading nothing', async () => {
    const { req } = mockRequest(list())
    await expect(downloadRequestedRecord(req, 'REL-0')).rejects.toThrow(/is Expired/)
  })

  it('treats the empty body MyChart answers for a dead link as a failure', async () => {
    const { req } = mockRequest([...list(), { body: new Uint8Array(), headers: {} }])
    await expect(downloadRequestedRecord(req, 'REL-1')).rejects.toThrow(/an empty body/)
  })

  it('falls back to a safe name when MyChart sends no Content-Disposition', async () => {
    const { req } = mockRequest([...list(), { body: new Uint8Array([1]), headers: { 'content-type': 'application/zip' } }])
    expect((await downloadRequestedRecord(req, 'REL-1')).fileName).toBe('EHI Export.zip')
  })
})
