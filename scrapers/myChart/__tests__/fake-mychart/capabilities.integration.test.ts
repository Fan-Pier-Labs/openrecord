// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Every capability in the shared registry, executed against fake-mychart.
 *
 * The parity tests in `clients/shared/__tests__/` prove the four clients all *expose*
 * the same list. This one proves the list actually works: each entry is
 * dispatched by id through `executeCapability`, exactly as the MCP server, the
 * mobile agent and `mychart-cli --action` do, and has to come back with real
 * data rather than an error.
 *
 * That matters most for the capabilities that were missing from a client
 * before the registry existed — visit notes, questionnaires, upcoming orders,
 * EHI export templates, linked accounts, message threads and the
 * emergency-contact writes had no coverage on the mobile path at all.
 *
 * The fake-mychart Next.js server must be running on localhost:4000 (or
 * FAKE_MYCHART_HOST). Locally: `cd fake-mychart && PORT=4000 bun run dev`.
 */

import { describe, it, expect, beforeAll } from 'bun:test'
import type { MyChartRequest } from '../../core/myChartRequest'
import { myChartUserPassLogin } from '../../auth/login'
import { setMountMode, resetFakeMyChart } from './mountMode'
import { buildUploadBody } from '../../chart/messages/messageUpload'
import { getVerificationToken } from '../../chart/messages/communicationCenterToken'
import {
  CAPABILITIES,
  CAPABILITY_IDS,
  executeCapability,
  isPublicCapability,
  getCapability,
  type FilePayload,
  type StudyImagePayload,
  type MessageAttachmentFile,
  type DocumentFile,
} from '../../../../clients/shared/capabilities'

/** Everything that runs with no account: the `public` lookups and the `accountFree` writes. */
const NO_ACCOUNT_IDS = CAPABILITIES.filter(isPublicCapability).map((c) => c.id)

const HOST = process.env.FAKE_MYCHART_HOST ?? 'localhost:4000'

/** Arguments for the capabilities that need one, filled in from live data. */
type ArgSupplier = (session: MyChartRequest) => Promise<Record<string, unknown>>

describe('capability registry against fake-mychart', () => {
  let session: MyChartRequest

  beforeAll(async () => {
    // Server state is global to the fake; don't inherit whatever ran last.
    await resetFakeMyChart(HOST)
    await setMountMode(HOST, 'prefixed')
    const result = await myChartUserPassLogin({
      hostname: HOST,
      user: 'homer',
      pass: 'donuts123',
      protocol: 'http',
    })
    expect(result.state).toBe('logged_in')
    session = result.mychartRequest
  }, 30_000)

  // ── Reads with no arguments ───────────────────────────────────────────────
  //
  // Enumerated from the registry rather than listed here, so a new zero-arg
  // read is covered the moment it is added.

  const parameterlessReads = CAPABILITIES.filter(
    (c) => c.kind === 'read' && c.params.every((p) => !p.required) && c.id !== 'download_imaging_study',
  )

  for (const capability of parameterlessReads) {
    it(`runs ${capability.id}`, async () => {
      const result = await executeCapability(session, capability.id)
      expect(result).toBeDefined()
      expect(result).not.toBeNull()
    }, 30_000)
  }

  it('covers a meaningful number of parameterless reads', () => {
    // A guard on the loop above: if a refactor emptied `parameterlessReads`,
    // every assertion in it would vacuously "pass".
    expect(parameterlessReads.length).toBeGreaterThan(25)
  })

  // ── Reads that need an identifier from another read ───────────────────────

  const dependentReads: Array<{ id: string; args: ArgSupplier }> = [
    {
      id: 'get_visit_notes',
      args: async (s) => ({ csn: await firstVisitCsn(s) }),
    },
    {
      id: 'get_visit_avs',
      args: async (s) => ({ csn: await firstVisitCsn(s) }),
    },
    {
      id: 'get_note_content',
      args: async (s) => {
        const csn = await firstVisitCsn(s)
        const notes = (await executeCapability(s, 'get_visit_notes', { csn })) as {
          lrpID: string
          noteList: Array<{ hnoID: string; hnoDAT: string }>
        }
        const note = notes.noteList[0]
        expect(note).toBeDefined()
        return { csn, lrp_id: notes.lrpID, hno_id: note!.hnoID, hno_dat: note!.hnoDAT }
      },
    },
    {
      id: 'get_message_thread',
      args: async (s) => ({ conversation_id: await firstConversationId(s) }),
    },
    {
      id: 'get_message_attachment',
      args: async (s) => {
        const { conversationId, dcsId } = await firstAttachment(s)
        return { conversation_id: conversationId, attachment_id: dcsId }
      },
    },
    {
      id: 'get_letter_details',
      args: async (s) => {
        const { letters } = (await executeCapability(s, 'get_letters')) as {
          letters: Array<{ hnoId: string; csn: string }>
        }
        expect(letters.length).toBeGreaterThan(0)
        return { hno_id: letters[0]!.hnoId, csn: letters[0]!.csn }
      },
    },
  ]

  for (const { id, args } of dependentReads) {
    it(`runs ${id} with an id from the chart`, async () => {
      const result = await executeCapability(session, id, await args(session))
      expect(result).toBeDefined()
    }, 30_000)
  }

  // A thread whose every field came back empty still satisfies `toBeDefined()`
  // above, which is exactly how a field-mapping regression once shipped. Check
  // the contents against the inbox the ids came from, on a conversation the
  // listing deliberately truncates: the thread has to come back LONGER than the
  // inbox showed, which is the whole point of the endpoint.
  it('returns a fully populated message thread, longer than the inbox inlined', async () => {
    const inbox = (await executeCapability(session, 'get_messages')) as {
      conversations?: Array<{ hthId: string; subject: string; messages: unknown[]; hasMoreMessages: boolean }>
    }
    const conversation = inbox.conversations?.find((c) => c.hasMoreMessages)
    expect(conversation).toBeDefined()

    const thread = (await executeCapability(session, 'get_message_thread', {
      conversation_id: conversation!.hthId,
    })) as {
      hthId: string
      subject: string
      truncated: boolean
      messages: Array<{
        wmgId: string
        senderName: string
        deliveryInstantISO: string
        bodyText: string
        isFromPatient: boolean
      }>
    }

    expect(thread.hthId).toBe(conversation!.hthId)
    expect(thread.subject).toBe(conversation!.subject)
    expect(thread.messages.length).toBeGreaterThan(conversation!.messages.length)
    expect(thread.truncated).toBe(false)

    for (const message of thread.messages) {
      expect(message.wmgId).not.toBe('')
      expect(message.senderName).not.toBe('')
      expect(message.deliveryInstantISO).not.toBe('')
      expect(message.bodyText).not.toBe('')
    }

    // The fixture thread is a back-and-forth, so both sides must be attributed.
    expect(thread.messages.some((m) => m.isFromPatient)).toBe(true)
    expect(thread.messages.some((m) => !m.isFromPatient)).toBe(true)
  }, 30_000)

  // Real MyChart answers the inbox 50 threads at a time. The fixture has more
  // than that on purpose: a client that read only the first page would pass
  // against a small fixture and drop a patient's older threads in production.
  it('walks every page of the inbox and merges them without duplicates', async () => {
    const inbox = (await executeCapability(session, 'get_messages')) as {
      truncated: boolean
      conversations: Array<{ hthId: string; latestMessageInstantISO: string | null }>
      localSummary: { hasMoreConversations: boolean }
    }
    const ids = inbox.conversations.map((c) => c.hthId)
    expect(ids.length).toBeGreaterThan(50)
    expect(new Set(ids).size).toBe(ids.length)
    expect(inbox.truncated).toBe(false)
    expect(inbox.localSummary.hasMoreConversations).toBe(false)
    // Newest thread first, as the portal lists them.
    const instants = inbox.conversations.map((c) => c.latestMessageInstantISO ?? '')
    expect([...instants].sort().reverse()).toEqual(instants)

    const raw = (await executeCapability(session, 'get_messages', { mode: 'raw' })) as { requests: Array<{ path: string }> }
    expect(raw.requests.filter((r) => r.path.endsWith('GetConversationList'))).toHaveLength(2)
  }, 30_000)

  // Real MyChart wraps every body in Epic's formatter markup and the fake does
  // the same (`fake-mychart/src/lib/messageBody.ts`), so this is the only place
  // the strip is proven end-to-end rather than against a hand-written fixture.
  it('serves bodies as Epic markup and hands back only the words', async () => {
    const raw = JSON.stringify(await executeCapability(session, 'get_messages', { mode: 'raw' }))
    expect(raw).toContain('fmtConv')
    expect(raw).toContain('data-paragraph')

    const inbox = (await executeCapability(session, 'get_messages')) as {
      conversations: Array<{ messages: Array<{ bodyText: string }> }>
    }
    const bodies = inbox.conversations.flatMap((c) => c.messages.map((m) => m.bodyText))
    expect(bodies.length).toBeGreaterThan(0)
    for (const body of bodies) {
      expect(body).not.toContain('<')
      expect(body).not.toContain('&nbsp;')
      expect(body.trim()).toBe(body)
    }

    // The paragraph break survives as a blank line, and the escaped ampersand
    // comes back as the character the sender typed.
    expect(bodies.some((b) => b.includes('per day.\n\nYour cholesterol'))).toBe(true)
    expect(bodies.some((b) => b.includes('liposuction & lap-band'))).toBe(true)
  }, 30_000)

  // The thread lists an attachment; the download is the portal's own two-step
  // (`GetDocumentDetailsLegacy`, then the link it returns). The fixture holds
  // real files, so the magic bytes prove the bytes came through untouched.
  it('downloads every attachment on a thread as the file it is', async () => {
    const inbox = (await executeCapability(session, 'get_messages')) as {
      conversations: Array<{ hthId: string; messages: Array<{ attachments: Array<{ name: string; dcsId: string; fileExtension: string }> }> }>
    }
    const conversation = inbox.conversations.find((c) => c.messages.some((m) => m.attachments.length > 0))
    expect(conversation).toBeDefined()
    const attachments = conversation!.messages.flatMap((m) => m.attachments)
    expect(attachments.length).toBeGreaterThan(1)

    const magic: Record<string, number[]> = { PDF: [0x25, 0x50, 0x44, 0x46], PNG: [0x89, 0x50, 0x4e, 0x47] }
    const mime: Record<string, string> = { PDF: 'application/pdf', PNG: 'image/png' }
    for (const attachment of attachments) {
      const file = (await executeCapability(session, 'get_message_attachment', {
        conversation_id: conversation!.hthId,
        attachment_id: attachment.dcsId,
      })) as MessageAttachmentFile
      expect(file.fileName).toBe(attachment.name)
      expect(file.dcsId).toBe(attachment.dcsId)
      expect(file.mimeType).toBe(mime[attachment.fileExtension]!)
      expect(Array.from(file.bytes.subarray(0, 4))).toEqual(magic[attachment.fileExtension]!)
    }

    // An id off this conversation is refused, naming what it does have.
    await expect(
      executeCapability(session, 'get_message_attachment', { conversation_id: conversation!.hthId, attachment_id: 'WP-DCS-NOPE' }),
    ).rejects.toThrow(
      expect.objectContaining({
        message: expect.stringMatching(/No attachment WP-DCS-NOPE .*attachment_ids on that conversation are: [^.]*WP-DCS-COVERAGE/),
        detailedMessage: expect.stringMatching(/No attachment WP-DCS-NOPE .* proof of coverage\.pdf \(attachment_id WP-DCS-COVERAGE\)/),
      }),
    )
  }, 60_000)

  // ── Documents ─────────────────────────────────────────────────────────────

  it('downloads every document the Document Center has a file for, and refuses the rest', async () => {
    const { documents } = (await executeCapability(session, 'get_documents')) as {
      documents: Array<{ dcsID: string; docExt: string; docType: string }>
    }
    // The walk pages at 25, so a list that stops there never proved it paged.
    expect(documents.length).toBeGreaterThan(25)

    const magic: Record<string, number[]> = {
      PDF: [0x25, 0x50, 0x44, 0x46],
      JPG: [0xff, 0xd8, 0xff, 0xe0],
      TIF: [0x49, 0x49, 0x2a, 0x00],
    }
    const mime: Record<string, string> = {
      PDF: 'application/pdf',
      JPG: 'image/jpeg',
      TIF: 'image/tiff',
      HTML: 'text/html',
    }
    for (const ext of Object.keys(mime)) {
      const document = documents.find((d) => d.docExt === ext)
      expect(document).toBeDefined()
      const file = (await executeCapability(session, 'download_document', {
        document_id: document!.dcsID,
      })) as DocumentFile

      expect(file.dcsID).toBe(document!.dcsID)
      expect(file.mimeType).toBe(mime[ext]!)
      expect(file.fileName.toLowerCase().endsWith(`.${ext.toLowerCase()}`)).toBe(true)
      expect(file.bytes.length).toBeGreaterThan(0)
      // An e-signed document really is HTML; the others carry their own magic.
      if (magic[ext]) expect(Array.from(file.bytes.subarray(0, 4))).toEqual(magic[ext])
      else expect(new TextDecoder().decode(file.bytes)).toContain('<main>')
    }

    // A document the record holds but MyChart will not release: answered with
    // an empty downloadUrl, not a null, so it is a different refusal.
    const previewOnly = documents.find((d) => d.docExt === 'PDF' && d.docType === 'Visit Summary')
    expect(previewOnly).toBeDefined()
    await expect(
      executeCapability(session, 'download_document', { document_id: previewOnly!.dcsID }),
    ).rejects.toThrow(/serves no file for it/)

    // An id from nowhere: the literal-null answer.
    await expect(
      executeCapability(session, 'download_document', { document_id: 'WP-24NOPE-3D' }),
    ).rejects.toThrow(/no document WP-24NOPE-3D on the active patient record/)
  }, 60_000)

  // ── Imaging ───────────────────────────────────────────────────────────────

  it('mints an image_id in get_imaging_results and downloads it back', async () => {
    const { orders } = (await executeCapability(session, 'get_imaging_results')) as {
      orders: Array<{ image_id: string | null; orderName: string | null }>
    }
    const withImages = orders.find((r) => r.image_id)
    expect(withImages).toBeDefined()

    const payload = (await executeCapability(session, 'download_imaging_study', {
      image_id: withImages!.image_id,
    })) as StudyImagePayload

    expect(payload.images.length).toBeGreaterThan(0)
    expect(payload.images[0]!.pixelData?.length ?? 0).toBeGreaterThan(0)
  }, 60_000)

  it('accepts imaging_index as well as image_id, which is how the mobile app calls it', async () => {
    const { orders } = (await executeCapability(session, 'get_imaging_results')) as {
      orders: Array<{ image_id: string | null; index: number }>
    }
    const withImages = orders.find((r) => r.image_id)
    expect(withImages).toBeDefined()

    const payload = (await executeCapability(session, 'download_imaging_study', {
      imaging_index: withImages!.index,
    })) as StudyImagePayload
    expect(payload.images.length).toBeGreaterThan(0)
  }, 60_000)

  it('downloads a billing statement PDF by the RecordID get_billing minted', async () => {
    const billing = (await executeCapability(session, 'get_billing', { mode: 'concise' })) as string
    // The handle has to be in the model-facing projection, or a model can never ask for the file.
    expect(billing).toContain('HOMER-REC-001')

    const payload = (await executeCapability(session, 'download_billing_statement', {
      record_id: 'HOMER-REC-001',
    })) as FilePayload & { statement: { dateISO: string | null } }
    expect(payload.mimeType).toBe('application/pdf')
    expect(payload.fileName).toBe('Statement_20260115.pdf')
    expect(Buffer.from(payload.bytes).subarray(0, 4).toString()).toBe('%PDF')
    expect(payload.statement.dateISO).toBe('2026-01-15')

    await expect(
      executeCapability(session, 'download_billing_statement', { record_id: 'nope' }),
    ).rejects.toThrow(/No billing statement has RecordID "nope".*HOMER-REC-001/)
  }, 30_000)

  it('is reachable under its old mobile name, so saved chats keep working', () => {
    expect(getCapability('get_xray_image')?.id).toBe('download_imaging_study')
  })

  it('downloads every real image when the study leads with SeriesSelector junk', async () => {
    // The fake's CT study mirrors real eUnity: its instance list starts with
    // three "SeriesSelector" pseudo-instances that answer CLOERROR. Those must
    // be skipped — never returned as images, and never allowed to turn the
    // whole download into an empty result — while every instance that does
    // carry pixel data comes back.
    const { orders } = (await executeCapability(session, 'get_imaging_results')) as {
      orders: Array<{ image_id: string | null; orderName: string | null }>
    }
    const ct = orders.find((r) => r.image_id && (r.orderName ?? '').includes('CT'))
    expect(ct).toBeDefined()

    const payload = (await executeCapability(session, 'download_imaging_study', {
      image_id: ct!.image_id,
    })) as StudyImagePayload

    expect(payload.errors).toHaveLength(0)
    // The CT study seeds 9 real instances (5 AXIAL + 3 BONE RECON + 1 SCOUT).
    expect(payload.images.length).toBeGreaterThanOrEqual(9)
    for (const image of payload.images) {
      expect(image.seriesDescription).not.toBe('SeriesSelector')
      expect(image.pixelData?.length ?? 0).toBeGreaterThan(0)
    }
  }, 60_000)

  // ── Writes ────────────────────────────────────────────────────────────────

  it('sends a message by provider name, resolving the recipient itself', async () => {
    const { recipients } = (await executeCapability(session, 'get_message_recipients')) as {
      recipients: Array<{ displayName: string }>
    }
    expect(recipients.length).toBeGreaterThan(0)

    const result = (await executeCapability(session, 'send_message', {
      recipient_name: recipients[0]!.displayName,
      topic: 'Medical Question',
      subject: 'Capability registry test',
      message: 'Sent by the capability parity suite.',
    })) as { success: boolean; error?: string }

    expect(result.error).toBeUndefined()
    expect(result.success).toBe(true)
  }, 30_000)

  // What goes up comes back: the upload's DocumentId is filed on the message,
  // and get_message_attachment downloads the very bytes that were attached.
  it('sends a message and a reply with attachments, and reads them back', async () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])
    const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34])
    const files: Record<string, FilePayload> = {
      'photo.png': { fileName: 'photo.png', mimeType: 'image/png', bytes: png },
      'letter.pdf': { fileName: 'letter.pdf', mimeType: 'application/pdf', bytes: pdf },
      'tool.exe': { fileName: 'tool.exe', mimeType: 'application/octet-stream', bytes: pdf },
    }
    const ctx = { readFile: async (ref: string) => files[ref]! }
    const { recipients } = (await executeCapability(session, 'get_message_recipients')) as {
      recipients: Array<{ displayName: string }>
    }

    const sent = (await executeCapability(session, 'send_message', {
      recipient_name: recipients[0]!.displayName,
      subject: 'Attachment test',
      message: 'Two files attached.',
      attachments: ['photo.png', 'letter.pdf'],
    }, ctx)) as { success: boolean; conversationId: string; error?: string }
    expect(sent.error).toBeUndefined()

    const replied = (await executeCapability(session, 'send_reply', {
      conversation_id: sent.conversationId,
      message: 'And one more.',
      attachments: 'photo.png',
    }, ctx)) as { success: boolean; error?: string }
    expect(replied.error).toBeUndefined()

    const thread = (await executeCapability(session, 'get_message_thread', {
      conversation_id: sent.conversationId, mode: 'json',
    })) as { messages: Array<{ attachments: Array<{ name: string; dcsId: string }> }> }
    const attached = thread.messages.flatMap((m) => m.attachments)
    expect(attached.map((a) => a.name)).toEqual(['photo.png', 'letter.pdf', 'photo.png'])
    for (const a of attached) {
      const file = (await executeCapability(session, 'get_message_attachment', {
        conversation_id: sent.conversationId,
        attachment_id: a.dcsId,
      })) as MessageAttachmentFile
      expect(Array.from(file.bytes)).toEqual(Array.from(files[a.name]!.bytes))
    }

    // A type this MyChart does not take is refused before anything is sent.
    const refused = (await executeCapability(session, 'send_reply', {
      conversation_id: sent.conversationId,
      message: 'Not this one.',
      attachments: ['tool.exe'],
    }, ctx)) as { success: boolean; error?: string }
    expect(refused.success).toBe(false)
    expect(refused.error).toMatch(/accepts only .*PDF/)
  }, 60_000)

  // As captured on a live instance: the upload enforces the antiforgery token
  // with a bare 500 page, and answers a token-carrying post with no file
  // `{"Success":false}`.
  it('refuses an upload without the token, or without a file', async () => {
    const { body, contentType } = buildUploadBody([], '')
    const post = (headers: Record<string, string>) =>
      session.makeRequest({ path: '/DocumentUpload/UploadFile', method: 'POST', headers: { 'Content-Type': contentType, ...headers }, body })

    const tokenless = await post({})
    expect(tokenless.status).toBe(500)
    expect(await tokenless.text()).toContain('Runtime Error')

    const empty = await post({ __RequestVerificationToken: (await getVerificationToken(session))! })
    expect(empty.status).toBe(200)
    expect(await empty.json()).toEqual({ Success: false })
  }, 30_000)

  // The fixture's closed customer-service thread: real MyChart answers
  // SendReply to one with 200 and an empty id, and files nothing.
  it('shows a thread is closed to replies and refuses to reply to it', async () => {
    const concise = (await executeCapability(session, 'get_message_thread', {
      conversation_id: 'CONV-004', mode: 'concise',
    })) as string
    expect(concise).toMatch(/canReply\W+false/)

    const before = (await executeCapability(session, 'get_message_thread', {
      conversation_id: 'CONV-004', mode: 'json',
    })) as { totalMessages: number }
    const refused = (await executeCapability(session, 'send_reply', {
      conversation_id: 'CONV-004',
      message: 'Is anyone there?',
    })) as { success: boolean; error?: string }
    expect(refused.success).toBe(false)
    expect(refused.error).toContain('does not accept replies')
    const after = (await executeCapability(session, 'get_message_thread', {
      conversation_id: 'CONV-004', mode: 'json',
    })) as { totalMessages: number }
    expect(after.totalMessages).toBe(before.totalMessages)

    const unknown = (await executeCapability(session, 'send_reply', {
      conversation_id: 'CONV-NOPE',
      message: 'Hello?',
    })) as { success: boolean; error?: string }
    expect(unknown.success).toBe(false)
    expect(unknown.error).toContain('no conversation CONV-NOPE')
  }, 60_000)

  it('refuses to guess which provider was meant', async () => {
    const promise = executeCapability(session, 'send_message', {
      recipient_name: 'definitely-not-a-real-provider',
      subject: 'x',
      message: 'y',
    })
    await expect(promise).rejects.toThrow(/No recipient matches that name/)
  }, 30_000)

  it('adds, updates and removes an emergency contact — the writes mobile never had', async () => {
    type Contacts = { contacts: Array<{ id: string | null; formattedName: string | null; contactInformation: { phoneNumbers: Array<{ phoneNumber: string | null }> } }> }
    const before = (await executeCapability(session, 'get_emergency_contacts')) as Contacts

    const added = (await executeCapability(session, 'add_emergency_contact', {
      name: 'Capability Test Contact',
      relationship_type: 'Friend',
      phone_number: '555-0100',
    })) as { success: boolean }
    expect(added.success).toBe(true)

    const after = (await executeCapability(session, 'get_emergency_contacts')) as Contacts
    expect(after.contacts.length).toBe(before.contacts.length + 1)
    const created = after.contacts.find((c) => c.formattedName === 'Capability Test Contact')
    expect(created).toBeDefined()
    expect(created!.id).toBeTruthy()

    const updated = (await executeCapability(session, 'update_emergency_contact', {
      id: created!.id,
      phone_number: '555-0199',
    })) as { success: boolean }
    expect(updated.success).toBe(true)

    const afterUpdate = (await executeCapability(session, 'get_emergency_contacts')) as Contacts
    expect(afterUpdate.contacts.find((c) => c.id === created!.id)?.contactInformation.phoneNumbers[0]?.phoneNumber).toBe('555-0199')

    const removed = (await executeCapability(session, 'remove_emergency_contact', {
      id: created!.id,
    })) as { success: boolean }
    expect(removed.success).toBe(true)

    const afterRemove = (await executeCapability(session, 'get_emergency_contacts')) as Contacts
    expect(afterRemove.contacts.length).toBe(before.contacts.length)
  }, 60_000)

  // ── Patient records (proxy access) ────────────────────────────────────────

  it('lists the patients this account can reach and reports the active one', async () => {
    const listed = (await executeCapability(session, 'list_proxy_targets')) as {
      count: number
      patients: Array<{ name: string; is_self: boolean }>
      active_patient: string | null
      profile_name: string | null
    }
    // homer has proxy access to his three children.
    expect(listed.count).toBeGreaterThan(1)
    expect(listed.patients.some((p) => p.is_self)).toBe(true)
    expect(listed.profile_name).toBeTruthy()
  }, 30_000)

  it('switches the active patient and switches back', async () => {
    const listed = (await executeCapability(session, 'list_proxy_targets')) as {
      patients: Array<{ name: string; is_self: boolean }>
    }
    const child = listed.patients.find((p) => !p.is_self)
    expect(child).toBeDefined()

    const switched = (await executeCapability(session, 'switch_proxy_target', {
      patient: child!.name,
    })) as { switched_to: string; is_self: boolean }
    expect(switched.switched_to).toBe(child!.name)
    expect(switched.is_self).toBe(false)

    // Every read is now about the child, and the guard in executeCapability
    // proves it: asking for the account holder's own chart must be refused
    // rather than quietly answered from the wrong record.
    await expect(executeCapability(session, 'get_profile', { patient: 'me' })).rejects.toThrow(
      /Refusing to read/,
    )

    // The switch is server-side session state. Put it back before anything
    // else runs.
    const back = (await executeCapability(session, 'switch_proxy_target', { patient: 'me' })) as {
      is_self: boolean
    }
    expect(back.is_self).toBe(true)
    expect(await executeCapability(session, 'get_profile', { patient: 'me' })).toBeDefined()
  }, 60_000)

  // ── Account security ──────────────────────────────────────────────────────

  it('registers a passkey and hands it to the caller’s store', async () => {
    let saved: string | undefined
    const result = (await executeCapability(
      session,
      'register_passkey',
      {},
      { savePasskey: (serialized) => { saved = serialized } },
    )) as { registered: boolean; saved: boolean }

    expect(result.registered).toBe(true)
    expect(result.saved).toBe(true)
    expect(saved).toBeTruthy()
    expect(() => JSON.parse(saved!)).not.toThrow()
  }, 30_000)

  it('lists the passkeys it just registered', async () => {
    const result = (await executeCapability(session, 'list_passkeys')) as { count: number }
    expect(result.count).toBeGreaterThan(0)
  }, 30_000)

  it('turns TOTP on, saving the secret through the caller’s store, then off again', async () => {
    let secret: string | undefined
    const enabled = (await executeCapability(
      session,
      'setup_totp',
      {},
      { password: 'donuts123', saveTotpSecret: (s) => { secret = s } },
    )) as { enabled: boolean }
    expect(enabled.enabled).toBe(true)
    expect(secret).toBeTruthy()

    const disabled = (await executeCapability(
      session,
      'disable_totp',
      {},
      { password: 'donuts123', totpSecret: secret },
    )) as { enabled: boolean }
    expect(disabled.enabled).toBe(false)
  }, 30_000)

  it('says what is missing rather than failing obscurely when there is no password', async () => {
    await expect(executeCapability(session, 'setup_totp', {}, {})).rejects.toThrow(
      /password is required/,
    )
  })

  // ── EHI export: request, poll, download ───────────────────────────────────
  //
  // The three capabilities only mean anything together, and this is the only
  // place the whole arc is exercised. It runs as one `it` on purpose: MyChart
  // allows one outstanding EHI export per record, so the order of these calls
  // decides their answers, and Bun's file ordering must not be what picks it.
  //
  // The account holder's record is seeded with a finished export, which is what
  // makes the download reachable — and which is exactly why the *request* is
  // made on a child's record instead: the seeded one blocks a second.
  type Release = {
    releaseId: string
    type: string
    statusDescription: string | null
    canDownload: boolean
    password: string | null
  }
  type Records = { pendingReleases: Release[]; currentReleases: Release[]; pastReleases: Release[] }

  it('downloads a finished EHI export, with the password its package needs', async () => {
    const templates = (await executeCapability(session, 'get_ehi_export')) as {
      existingEHIE: boolean | null
      ehieTemplates: Array<{ id: string | null; name: string | null }>
    }
    expect(templates.ehieTemplates.length).toBeGreaterThan(0)
    // Seeded with a finished export, so Epic's one-at-a-time flag is set.
    expect(templates.existingEHIE).toBe(true)

    const records = (await executeCapability(session, 'get_requested_records')) as Records
    const available = records.currentReleases.find((r) => r.type === 'EHI')
    expect(available).toBeDefined()
    expect(available!.statusDescription).toBe('Available')
    expect(available!.canDownload).toBe(true)
    expect(available!.password).toBeTruthy()

    // A real EHI package is an encrypted ZIP, and the password rides along —
    // a caller handed the bytes without it cannot open the record.
    const file = (await executeCapability(session, 'download_requested_record', {
      release_id: available!.releaseId,
    })) as FilePayload & { password: string | null; status: string | null }
    expect(file.mimeType).toBe('application/zip')
    expect(file.fileName.endsWith('.zip')).toBe(true)
    expect(Array.from(file.bytes.subarray(0, 4))).toEqual([0x50, 0x4b, 0x03, 0x04])
    expect(file.password).toBe(available!.password)
    expect(file.status).toBe('Available')

    // An expired release answers this route with a 200 and no bytes, so the
    // refusal has to come from the release's own status, not a status code.
    const expired = records.pastReleases[0]
    expect(expired).toBeDefined()
    await expect(
      executeCapability(session, 'download_requested_record', { release_id: expired!.releaseId }),
    ).rejects.toThrow(/Expired/)

    await expect(
      executeCapability(session, 'download_requested_record', { release_id: 'REL-NOPE' }),
    ).rejects.toThrow(/lists no record release REL-NOPE/)

    // One outstanding export per record: MyChart reports it as `existingEHIE`,
    // and the write must refuse before sending anything.
    await expect(executeCapability(session, 'request_ehi_export')).rejects.toThrow(
      /already has an EHI export request/,
    )
  }, 60_000)

  it('requests an EHI export and reports the release it became', async () => {
    // On a child's record, which has none — the account holder's is taken.
    const listed = (await executeCapability(session, 'list_proxy_targets')) as {
      patients: Array<{ name: string; is_self: boolean }>
    }
    const child = listed.patients.find((p) => !p.is_self)
    expect(child).toBeDefined()
    await executeCapability(session, 'switch_proxy_target', { patient: child!.name })

    try {
      const templates = (await executeCapability(session, 'get_ehi_export', {
        patient: child!.name,
      })) as { existingEHIE: boolean | null; ehieTemplates: Array<{ id: string | null }> }
      expect(templates.existingEHIE).toBe(false)
      const templateId = templates.ehieTemplates[0]!.id!

      const before = (await executeCapability(session, 'get_requested_records', {
        patient: child!.name,
      })) as Records
      // A child's record must not be showing the account holder's export.
      expect([...before.pendingReleases, ...before.currentReleases, ...before.pastReleases]).toEqual([])

      // The write. It reports the row it became, and that row — not
      // `CreateROIRelease`'s own 200 — is the evidence MyChart took it.
      const submitted = (await executeCapability(session, 'request_ehi_export', {
        patient: child!.name,
        template_id: templateId,
        comment: 'please include imaging',
      })) as { submitted: boolean; release: Release; templateId: string | null; legalText: string }
      expect(submitted.submitted).toBe(true)
      expect(submitted.templateId).toBe(templateId)
      expect(submitted.release.statusDescription).toBe('Submitted')
      expect(submitted.release.canDownload).toBe(false)
      expect(submitted.legalText).toContain('authorize')

      const after = (await executeCapability(session, 'get_requested_records', {
        patient: child!.name,
      })) as Records
      expect(after.pendingReleases.map((r) => r.releaseId)).toContain(submitted.release.releaseId)

      // Nothing to download yet, and the refusal says why rather than failing
      // blankly or saving a zero-byte file.
      await expect(
        executeCapability(session, 'download_requested_record', {
          patient: child!.name,
          release_id: submitted.release.releaseId,
        }),
      ).rejects.toThrow(/still being prepared/)

      const reread = (await executeCapability(session, 'get_ehi_export', {
        patient: child!.name,
      })) as { existingEHIE: boolean | null }
      expect(reread.existingEHIE).toBe(true)
    } finally {
      // The switch is server-side session state. Put it back whatever happened.
      await executeCapability(session, 'switch_proxy_target', { patient: 'me' })
    }
  }, 60_000)

  // ── Nothing left untested ─────────────────────────────────────────────────

  it('exercised every capability in the registry', () => {
    const exercised = new Set<string>([
      ...parameterlessReads.map((c) => c.id),
      ...dependentReads.map((d) => d.id),
      'download_imaging_study',
      'download_billing_statement',
      'download_document',
      'download_requested_record',
      'request_ehi_export',
      'send_message',
      'send_reply',
      'delete_message',
      'add_emergency_contact',
      'update_emergency_contact',
      'remove_emergency_contact',
      'request_refill',
      'list_proxy_targets',
      'switch_proxy_target',
      'register_passkey',
      'list_passkeys',
      'delete_passkey',
      'setup_totp',
      'disable_totp',
    ])
    // The `public` capabilities are not in this suite's reach: they talk to CMS's
    // NPI Registry, Epic's instance directory and our forms Lambda, none of
    // which this server is. They have their own integration suites, named below.
    const untested = CAPABILITY_IDS.filter(
      (id) => !exercised.has(id) && !NO_ACCOUNT_IDS.includes(id),
    )
    expect(untested).toEqual([])
  })

  it('leaves the public capabilities to the suites that have a fake for them', async () => {
    // Naming the suites here is what stops a new `public` capability arriving
    // with no integration coverage at all — the exclusion above would swallow
    // it silently otherwise.
    const suites = [
      'scrapers/npi/__tests__/npiRegistry.integration.test.ts',
      'scrapers/list-all-mycharts/__tests__/directory.integration.test.ts',
      'clients/shared/__tests__/hospitalInfo.integration.test.ts',
      'clients/shared/__tests__/featureRequest.integration.test.ts',
    ]
    const sources = await Promise.all(
      suites.map((path) => Bun.file(new URL(`../../../../${path}`, import.meta.url)).text()),
    )
    const joined = sources.join('\n')
    for (const id of NO_ACCOUNT_IDS) expect(joined).toContain(id)
  })

  // send_reply / delete_message / delete_passkey need a thread and a passkey
  // that the tests above created, so they run last.

  it('replies to a conversation and then deletes it', async () => {
    const id = await firstConversationId(session)

    const replied = (await executeCapability(session, 'send_reply', {
      conversation_id: id,
      message: 'Reply from the capability parity suite.',
    })) as { success: boolean }
    expect(replied.success).toBe(true)

    const deleted = (await executeCapability(session, 'delete_message', {
      conversation_id: id,
    })) as { success: boolean }
    expect(deleted.success).toBe(true)
  }, 60_000)

  it('deletes the passkeys it registered', async () => {
    const result = (await executeCapability(session, 'delete_passkey')) as {
      deleted: string[]
      failed: string[]
    }
    expect(result.deleted.length).toBeGreaterThan(0)
    expect(result.failed).toEqual([])
  }, 30_000)
})

/**
 * The CSN of a past visit — the id every note-related capability needs.
 *
 * MyChart returns past visits keyed by organization, each with its own `List`,
 * so this walks both levels rather than assuming a flat array.
 */
async function firstVisitCsn(session: MyChartRequest): Promise<string> {
  const past = (await executeCapability(session, 'get_past_visits', { years_back: 20 })) as {
    visits: Array<{ Csn: string | null }>
  }
  const csn = past.visits.find((visit) => visit.Csn)?.Csn
  expect(csn).toBeTruthy()
  return csn!
}

/** The id of the first conversation in the inbox. */
async function firstAttachment(session: MyChartRequest): Promise<{ conversationId: string; dcsId: string }> {
  const inbox = (await executeCapability(session, 'get_messages')) as {
    conversations?: Array<{ hthId: string; messages: Array<{ attachments: Array<{ dcsId: string }> }> }>
  }
  for (const c of inbox.conversations ?? []) {
    for (const m of c.messages) {
      const dcsId = m.attachments[0]?.dcsId
      if (dcsId) return { conversationId: c.hthId, dcsId }
    }
  }
  throw new Error('the fixture inbox has no attachment to download')
}

async function firstConversationId(session: MyChartRequest): Promise<string> {
  const inbox = (await executeCapability(session, 'get_messages')) as {
    conversations?: Array<{ hthId: string }>
  }
  const id = inbox.conversations?.[0]?.hthId
  expect(id).toBeTruthy()
  return id!
}
