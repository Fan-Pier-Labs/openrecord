// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The whole EHI export flow against fake-mychart: submit, poll, download.
 *
 * Spans two scraper folders on purpose — `ehiExport` submits and
 * `requestedRecords` reports and downloads — because the thing worth testing
 * is that a submitted export shows up in the poll. That is the receipt the
 * write tells callers to check, and the reason the write is allowed to ship
 * without anyone having watched a real export land.
 *
 * The fake-mychart Next.js server must be running on localhost:4000 (or
 * FAKE_MYCHART_HOST). Locally: `cd fake-mychart && PORT=4000 bun run dev`.
 */

import { describe, it, expect, beforeAll } from 'bun:test'
import type { MyChartRequest } from '../../../core/myChartRequest'
import { myChartUserPassLogin } from '../../../auth/login'
import { resetFakeMyChart } from '../../../__tests__/fake-mychart/mountMode'
import { getEhiExportTemplates } from '../../ehiExport/ehiExport'
import { requestEhiExport } from '../../ehiExport/ehiExportRequest'
import { getRequestedRecords } from '../requestedRecords'
import { downloadRequestedRecord } from '../recordDownload'

const HOST = process.env.FAKE_MYCHART_HOST ?? 'localhost:4000'

describe('EHI export: request, poll and download', () => {
  let session: MyChartRequest

  beforeAll(async () => {
    await resetFakeMyChart(HOST)
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'homer', pass: 'donuts123', protocol: 'http' })
    expect(result.state).toBe('logged_in')
    session = result.mychartRequest
  }, 30_000)

  it('lists the seeded releases with their status spelled out', async () => {
    const records = await getRequestedRecords(session)
    const available = records.currentReleases.find((r) => r.releaseId === 'REL-EHI-001')
    // isDownloadable is null on a real available package too — the documentId
    // is what says there is a file to fetch.
    expect(available).toMatchObject({ type: 'EHI', status: '2', statusName: 'Available', isDownloadable: null, isEncrypted: true })
    expect(available!.documentId).not.toBe('')
    expect(records.pastReleases[0]).toMatchObject({ statusName: 'Expired', isDownloadable: false })
  }, 30_000)

  it('downloads an available package as the archive MyChart serves', async () => {
    const file = await downloadRequestedRecord(session, 'REL-EHI-001')
    expect(file.mimeType).toBe('application/zip')
    expect(file.fileName).toBe('EHI Export.zip')
    // A real zip, not an error page the status code made look like one.
    expect([...file.bytes.subarray(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04])
    // The password is the only way into an encrypted package, so it comes back with it.
    expect(file.password).not.toBe('')
  }, 30_000)

  it('refuses a release the record does not hold instead of saving nothing', async () => {
    await expect(downloadRequestedRecord(session, 'REL-NOPE')).rejects.toThrow(/holds no release REL-NOPE/)
  }, 30_000)

  it('submits a request for a template the instance offers, and the poll is the receipt', async () => {
    const templates = await getEhiExportTemplates(session)
    const template = templates.ehieTemplates[0]
    expect(template?.id).toBeTruthy()

    const before = (await getRequestedRecords(session)).pendingReleases
    const { result } = await requestEhiExport(session, { templateId: template!.id!, comment: 'all of it, please' })
    expect(result).toMatchObject({ templateID: template!.id, accepted: true })

    const pending = (await getRequestedRecords(session)).pendingReleases
    expect(pending.length).toBe(before.length + 1)
    const filed = pending.at(-1)!
    // Status 8 and a null isDownloadable are what three real instances filed;
    // nothing observed has ever sat in Submitted.
    expect(filed).toMatchObject({ type: 'EHI', status: '8', statusName: 'InProgress', isDownloadable: null })
    expect(filed.releaseId).toBeTruthy()

    // Still being prepared: the download refuses and says what to wait for.
    await expect(downloadRequestedRecord(session, filed.releaseId!)).rejects.toThrow(/is InProgress/)
  }, 30_000)

  it('refuses a template id the instance does not offer, and files nothing', async () => {
    const before = (await getRequestedRecords(session)).pendingReleases.length
    await expect(requestEhiExport(session, { templateId: 'NOT-A-TEMPLATE' })).rejects.toThrow(/no EHI export template with id/)
    expect((await getRequestedRecords(session)).pendingReleases.length).toBe(before)
  }, 30_000)
})
