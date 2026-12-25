// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Integration tests that run all scrapers against the fake-mychart server.
 *
 * The fake-mychart Next.js server must be running on localhost:4000 before
 * these tests are executed. In CI this is handled by the workflow; locally
 * run `cd fake-mychart && PORT=4000 bun run dev` first.
 *
 * Run with: bun test scrapers/myChart/__tests__/fake-mychart/
 */

import { describe, it, expect, beforeAll, afterAll } from 'bun:test'
import { inflateSync } from 'zlib'
import type { MyChartRequest } from '../../core/myChartRequest'
import { readPatientPosition, sortImagesByPatientPosition } from '../../clo-image-parser/sortByPatientPosition'
import { parseWrapper } from '../../clo-image-parser/clo_to_bitmap'
import { Amf3Reader } from '../../../../shared/amf3Reader'
import { platformFetch } from '../../../http'
import { setMountMode, resetFakeMyChart, setFailingEndpoints, type MountMode } from './mountMode'
import { myChartUserPassLogin, myChartPasskeyLogin } from '../../auth/login'
import { setupPasskey } from '../../auth/setupPasskey'
import { passkeyLoginWithCounterRetry } from '../../auth/passkeyLoginRetry'

// Scrapers
import { getMyChartProfile, getEmail } from '../../chart/profile/profile'
import { getHealthSummary } from '../../chart/healthSummary/healthSummary'
import { getMedications } from '../../chart/medications/medications'
import { getAllergies } from '../../chart/allergies/allergies'
import { getHealthIssues } from '../../chart/healthIssues/healthIssues'
import { getImmunizations } from '../../chart/immunizations/immunizations'
import { getVitals } from '../../chart/vitals/vitals'
import { getInsurance } from '../../chart/insurance/insurance'
import { getCareTeam } from '../../chart/careTeam/careTeam'
import { getReferrals } from '../../chart/referrals/referrals'
import { getMedicalHistory } from '../../chart/medicalHistory/medicalHistory'
import { getPreventiveCare } from '../../chart/preventiveCare/preventiveCare'
import { getLetters } from '../../chart/letters/letters'
import { getEmergencyContacts, addEmergencyContact, updateEmergencyContact, removeEmergencyContact } from '../../chart/emergencyContacts/emergencyContacts'
import { getGoals } from '../../chart/goals/goals'
import { getNotificationPreferences } from '../../chart/notificationPreferences/notificationPreferences'
import { getAccountSettings } from '../../chart/accountSettings/accountSettings'
import { getDocuments } from '../../chart/documents/documents'
import { getUpcomingOrders } from '../../chart/upcomingOrders/upcomingOrders'
import { getQuestionnaires } from '../../chart/questionnaires/questionnaires'
import { getCareJourneys } from '../../chart/careJourneys/careJourneys'
import { getActivityFeed } from '../../chart/activityFeed/activityFeed'
import { getEducationMaterials } from '../../chart/educationMaterials/educationMaterials'
import { getEhiExportTemplates } from '../../chart/ehiExport/ehiExport'
import { upcomingVisits, pastVisits } from '../../chart/visits/visits'
import type { VisitStandard } from '../../chart/visits/visits'
import { executeCapability, decodeImageId } from '../../../../clients/shared/capabilities'
import { getVisitNotes, getNoteContent, getVisitAVS } from '../../chart/notes/notes'
import { listLabResults } from '../../chart/labs/labResults'
import { getBillingHistory } from '../../chart/bills/bills'
import { listConversations } from '../../chart/messages/conversations'
import { getConversationMessages } from '../../chart/messages/messageThreads'
import { getImagingResults } from '../../chart/labs/labResults'
import { followSamlChain, getImageViewerSamlUrl } from '../../eunity/imagingViewer'
import { downloadImagingStudyDirect } from '../../eunity/imagingDirectDownload'
const HOST = process.env.FAKE_MYCHART_HOST ?? 'localhost:4000'

/** The allergy element shape is uncaptured; the fake nests it under allergyItem. */
function allergyName(entry: unknown): string {
  const e = entry as { allergyItem?: { name?: string }; name?: string }
  return e.allergyItem?.name ?? e.name ?? ''
}

/** An imaging order with viewable pictures whose name contains `pattern`, plus the fdi/ord pair behind its image_id. */
async function imagingOrder(session: MyChartRequest, pattern: string) {
  const { orders } = await getImagingResults(session)
  const order = orders.find(o => o.image_id && (o.orderName ?? '').includes(pattern))
  expect(order).toBeDefined()
  return { order: order!, fdiContext: decodeImageId(order!.image_id!) }
}

// One fake server stands in for both real MyChart deployment shapes, so every
// scraper runs against each. setMountMode flips it; the session is established
// afterwards, because login is where the path prefix gets discovered.
const MOUNT_MODES: MountMode[] = ['prefixed', 'root']

for (const mode of MOUNT_MODES) {
  describe(`fake-mychart integration (${mode} mount)`, () => {
    let session: MyChartRequest

    beforeAll(async () => {
      // Server state is global to the fake; don't inherit whatever ran last.
      await resetFakeMyChart(HOST)
      await setMountMode(HOST, mode)
      const result = await myChartUserPassLogin({
        hostname: HOST,
        user: 'homer',
        pass: 'donuts123',
        protocol: 'http',
      })
      expect(result.state).toBe('logged_in')
      session = result.mychartRequest
    }, 30_000)

    it('serves the root redirect this deployment shape implies', async () => {
      const res = await fetch(`http://${HOST}/`, { redirect: 'manual' })
      expect(res.status).toBe(302)
      if (mode === 'root') {
        // Byte-for-byte what mychart.clevelandclinic.org sends — the relative
        // form and the trailing "?" are both part of the real response.
        expect(res.headers.get('location')).toBe('./Authentication/Login?')
      } else {
        expect(res.headers.get('location')).toContain('/MyChart/')
      }
    })

    it('serves MyChart routes at the domain root only when root-mounted', async () => {
      const res = await fetch(`http://${HOST}/Authentication/Login`, { redirect: 'manual' })
      expect(res.status).toBe(mode === 'root' ? 200 : 404)
    })

    it('discovers the right firstPathPart', () => {
      expect(session.firstPathPart).toBe(mode === 'root' ? null : 'MyChart')
    })

    it('builds URLs without a doubled route segment or a double slash', async () => {
      const requested: string[] = []
      // Spy on the URLs but still hit the real server: platformFetch is what
      // this session would have resolved to anyway.
      session.transport = (url, init) => {
        requested.push(url)
        return platformFetch(url, init)
      }
      try {
        expect(await getMyChartProfile(session)).not.toBeNull()
      } finally {
        session.transport = null
      }

      expect(requested.length).toBeGreaterThan(0)
      for (const url of requested) {
        expect(url).not.toContain('/Authentication/Authentication/')
        // No `//` beyond the one in `http://`.
        expect(url.slice('http://'.length)).not.toContain('//')
      }
    }, 15_000)

    it('getMyChartProfile returns Homer Simpson', async () => {
      const result = await getMyChartProfile(session)
      expect(result).not.toBeNull()
      expect(result!.name).toBe('Homer Jay Simpson')
      expect(result!.dob).toBe('05/12/1956')
      expect(result!.mrn).toBe('742')
      expect(result!.pcp).toBe('Dr. Julius Hibbert, MD')
    }, 10_000)

    it('getEmail returns email', async () => {
      const result = await getEmail(session)
      expect(result).not.toBeNull()
      expect(result).toContain('@')
    }, 10_000)

    it('getHealthSummary returns Homer data', async () => {
      const result = await getHealthSummary(session)
      expect(result).toBeDefined()
      expect(result.header.patientAge).toBe('69')
      expect(result.header.bloodType).toBe('O+')
      expect(result.patientFirstName).toBe('Homer')
    }, 10_000)

    it('getMedications returns medications', async () => {
      const result = await getMedications(session)
      expect(result).toBeDefined()
      expect(Array.isArray(result.prescriptions)).toBe(true)
      expect(result.prescriptions.length).toBeGreaterThan(0)
      expect(result.getPatientFirstName).toBe('Homer')
      const names = result.prescriptions.map((m) => m.name)
      expect(names).toContain('Duff Beer Extract 500mg')
    }, 10_000)

    it('getAllergies returns allergies', async () => {
      const result = await getAllergies(session)
      expect(result).toBeDefined()
      expect(Array.isArray(result.dataList)).toBe(true)
      expect(result.dataList.length).toBeGreaterThan(0)
      const names = result.dataList.map((a) => allergyName(a))
      expect(names).toContain('Vegetables')
    }, 10_000)

    it('getHealthIssues returns health issues', async () => {
      const result = await getHealthIssues(session)
      expect(result.dataList.length).toBeGreaterThan(0)
      const names = result.dataList.map((h) => h.healthIssueItem.name)
      expect(names).toContain('Obesity')
    }, 10_000)

    it('getImmunizations returns immunizations', async () => {
      const result = await getImmunizations(session)
      expect(result.immunizations.length).toBeGreaterThan(0)
    }, 10_000)

    it('keeps the other flowsheets when one flowsheet\'s readings fail, and names it', async () => {
      await setFailingEndpoints(HOST, [{ path: 'api/track-my-health/GetFlowsheetReadings', contains: 'EP-GLUCOSE' }])
      try {
        const result = await getVitals(session)
        expect(result.flowsheets.map((f) => f.name)).toEqual(['Vitals Trending'])
        expect(result.flowsheets[0]!.readings.length).toBeGreaterThan(0)
        expect(result.unloadedFlowsheets).toEqual([{ name: 'Blood Glucose Monitoring' }])
        expect(result.notice).toContain('1 of 2 flowsheets: Blood Glucose Monitoring')
      } finally {
        await setFailingEndpoints(HOST, [])
      }
    }, 30_000)

    it('keeps a flowsheet whose older page failed, and says its history stops early', async () => {
      // The second page of Vitals Trending asks for readings before its oldest one.
      await setFailingEndpoints(HOST, [{ path: 'api/track-my-health/GetFlowsheetReadings', contains: '"endInstantIso":"2025-01-20T08:15:00"' }])
      try {
        const result = await getVitals(session)
        expect(result.flowsheets.map((f) => f.name)).toEqual(['Vitals Trending', 'Blood Glucose Monitoring'])
        expect(result.truncatedFlowsheets).toEqual([{ name: 'Vitals Trending', oldestLoadedIso: '2025-01-20T08:15:00' }])
      } finally {
        await setFailingEndpoints(HOST, [])
      }
    }, 30_000)

    it('fails the vitals read when every flowsheet\'s readings fail', async () => {
      await setFailingEndpoints(HOST, ['api/track-my-health/GetFlowsheetReadings'])
      try {
        await expect(getVitals(session)).rejects.toThrow()
      } finally {
        await setFailingEndpoints(HOST, [])
      }
    }, 30_000)

    it('getVitals returns vitals, values included', async () => {
      const result = await getVitals(session)
      expect(result.flowsheets.length).toBeGreaterThan(0)

      // Every reading must carry its value. Numeric rows (Pulse, Weight) arrive
      // as numericValue next to an EMPTY stringValue, which used to blank them
      // while a plain length check still passed.
      const rowsByName = new Map<string, string>()
      for (const fs of result.flowsheets) {
        expect(fs.readings.length).toBeGreaterThan(0)
        for (const r of fs.readings) expect(r.value).not.toBe('')
        for (const row of fs.rows) if (row.id && row.name) rowsByName.set(row.name, row.id)
      }
      // Pinned by date rather than by position: the fixture holds several
      // readings per row, and which one comes first is not the contract.
      const valueOn = (name: string, day: string) => {
        const rowId = rowsByName.get(name)
        return result.flowsheets
          .flatMap((fs) => fs.readings)
          .find((r) => r.rowId === rowId && r.instantTakenIso?.startsWith(day))!.value
      }
      // Weight arrives in ounces and height in inches; `value` is in the row's
      // display unit, the way the MyChart UI shows it.
      expect(valueOn('Weight', '2026-01-10')).toBe('260')
      expect(valueOn('Weight', '2026-03-14')).toBe('252')
      expect(valueOn('Height', '2026-01-10')).toBe(`6' 0"`)
      expect(valueOn('Pulse', '2026-01-10')).toBe('88')
      expect(valueOn('Blood Pressure', '2026-01-10')).toBe('145/95')
    }, 10_000)

    it('getInsurance reads the coverages off GetCoverages, not the page', async () => {
      const result = await getInsurance(session)
      expect(result.hasNoCoverages).toBe(false)
      expect(result.ActiveCoverages.length).toBeGreaterThan(0)
      const active = result.ActiveCoverages[0]!
      expect(active.MemberId).toBeTruthy()
      expect(active.GroupNumber).toBeTruthy()
      expect(active.bucket).toBe('ActiveCoverages')
      // Buckets stay apart: a coverage still awaiting submission is not one a
      // clinic can bill today.
      expect(result.CoveragesPendingSubmission.length).toBeGreaterThan(0)
      expect(result.CoveragesPendingSubmission[0]!.SubscriberIsSelf).toBe(false)
    }, 10_000)

    it('getCareTeam returns internal and external providers', async () => {
      const result = await getCareTeam(session)
      expect(result.externalProvidersUnavailable).toBe(false)
      const pcp = result.ProvidersList.find(m => m.Relation === 'Primary Care Provider')
      expect(pcp?.Name).toBeTruthy()
      expect(pcp?.Specialty).toBeTruthy()
      expect(pcp?.IsExternal).toBe(false)
      expect(pcp?.fromExternalList).toBe(false)
      expect(result.ProvidersList.some(m => m.fromExternalList)).toBe(true)

      // A real care team is not all clinicians: one instance listed the
      // patient's insurance payer, with no NPI and no specialty.
      const payer = result.ProvidersList.find(m => m.Relation === 'Payer')
      expect(payer?.Name).toBeTruthy()
      expect(payer?.Specialty).toBe('')

      // The NPI is not in the list (its NationalProviderID is an encrypted
      // token) but in the provider bio the page links each clinician to.
      expect(pcp?.npi).toBe('1000000004')
      expect(pcp).not.toHaveProperty('NationalProviderID')
      expect(payer?.npi).toBeNull()
    }, 10_000)

    it('getReferrals returns referrals', async () => {
      const result = await getReferrals(session)
      expect(result.referralList.length).toBeGreaterThan(0)
    }, 10_000)

    it('getMedicalHistory returns structured history', async () => {
      const result = await getMedicalHistory(session)
      expect(result).toBeDefined()
      expect(result.medicalHistory).toBeDefined()
      expect(result.surgicalHistory).toBeDefined()
      expect(result.familyHistoryAndStatus).toBeDefined()
      expect(Array.isArray(result.medicalHistory.diagnoses)).toBe(true)
      expect(Array.isArray(result.surgicalHistory.surgeries)).toBe(true)
      expect(Array.isArray(result.familyHistoryAndStatus.familyMembers)).toBe(true)
      expect(result.socialHistory.smokingHistory).toHaveProperty('smokingTobaccoStatus')
    }, 10_000)

    it('getPreventiveCare reads the topics from GetTopics, not from the shell page', async () => {
      const result = await getPreventiveCare(session)
      expect(result.unavailable).toEqual([])
      expect(result.items.map(i => [i.Name, i.dueStatus])).toEqual([
        ['Colonoscopy', 'overdue'],
        ['Influenza Vaccine', 'not_due'],
        ['Lipid Panel', 'satisfied'],
      ])
      // Every field of the captured envelope survives, including the ones the
      // fixture leaves at the skeleton's neutral default.
      expect(result.items[0]).toMatchObject({
        TopicId: '32',
        StatusCode: '100_OVERDUE',
        Status: 'Overdue',
        FormattedDueDate: 'January 1, 2024',
        FormattedDoneDates: ['January 1, 2014'],
        SchedAppointmentCSN: '',
      })
      expect(result.settings).toMatchObject({ HasApptDetailsSecurity: true })
    }, 10_000)

    it('getLetters returns letters sorted newest-first with undated last', async () => {
      const { letters } = await getLetters(session)
      expect(letters.length).toBe(3)

      // Fake-mychart serves these in [Nov-2025, undated, Jan-2026] order.
      // The scraper must reorder them: newest first, undated tail.
      expect(letters[0]!.dateISO).toBe('2026-01-10T16:00:00Z')
      expect(letters[0]!.reason).toContain('Annual Physical')
      expect(letters[1]!.dateISO).toBe('2025-11-20T16:00:00Z')
      expect(letters[1]!.reason).toContain('ER Visit')
      expect(letters[2]!.dateISO).toBe('')
      expect(letters[2]!.reason).toContain('Sector 7G')
    }, 10_000)

    it('getEmergencyContacts returns contacts', async () => {
      const { contacts } = await getEmergencyContacts(session)
      expect(contacts.length).toBeGreaterThan(0)
      expect(contacts[0]!.formattedName).toBe('Marge Simpson')
      expect(contacts[0]!.id).toBeTruthy()
    }, 10_000)

    it('addEmergencyContact adds a new contact', async () => {
      const result = await addEmergencyContact(session, {
        name: 'Ned Flanders',
        relationshipType: 'Neighbor',
        phoneNumber: '(555) 636-2900',
      })
      expect(result.success).toBe(true)

      const { contacts } = await getEmergencyContacts(session)
      const ned = contacts.find(c => c.formattedName === 'Ned Flanders')
      expect(ned).toBeDefined()
      expect(ned!.relationToPatient.name).toBe('Neighbor')
      expect(ned!.contactInformation.phoneNumbers[0]?.phoneNumber).toBe('(555) 636-2900')
    }, 10_000)

    it('updateEmergencyContact updates an existing contact', async () => {
      const { contacts } = await getEmergencyContacts(session)
      const barney = contacts.find(c => c.formattedName === 'Barney Gumble')
      expect(barney).toBeDefined()

      const result = await updateEmergencyContact(session, {
        id: barney!.id!,
        phoneNumber: '(555) 999-0000',
      })
      expect(result.success).toBe(true)

      const updated = await getEmergencyContacts(session)
      const updatedBarney = updated.contacts.find(c => c.formattedName === 'Barney Gumble')
      expect(updatedBarney!.contactInformation.phoneNumbers[0]?.phoneNumber).toBe('(555) 999-0000')
    }, 10_000)

    it('removeEmergencyContact removes a contact', async () => {
      const { contacts } = await getEmergencyContacts(session)
      const ned = contacts.find(c => c.formattedName === 'Ned Flanders')
      expect(ned).toBeDefined()

      const result = await removeEmergencyContact(session, ned!.id!)
      expect(result.success).toBe(true)

      const after = await getEmergencyContacts(session)
      expect(after.contacts.find(c => c.formattedName === 'Ned Flanders')).toBeUndefined()
    }, 10_000)

    it('getGoals returns goals, minus the empty slot MyChart appends', async () => {
      const result = await getGoals(session)
      expect(result.unavailable).toEqual([])
      expect(result.careTeamGoals.length).toBeGreaterThan(0)
      // The fixture holds one real goal and the empty editable slot every real
      // instance appends; only the real one is a goal.
      expect(result.patientGoals).toHaveLength(1)
      expect(result.patientGoals[0]!.text).toBeTruthy()
    }, 10_000)

    it('getNotificationPreferences resolves the normalised wire shape into topics and channels', async () => {
      const result = await getNotificationPreferences(session)
      expect(result.contactInformationUnavailable).toBeUndefined()
      expect(result.groupers.map(g => g.title)).toEqual(['Appointments', 'Messages', 'Health', 'Billing', 'Account Management', 'Care Companion'])
      const topics = result.groupers.flatMap(g => g.concepts)
      // Every code the fixture uses decodes; none falls through as null.
      expect(topics.flatMap(c => c.medias).filter(m => m.channel === null || m.status === null)).toEqual([])
      const testResult = topics.find(c => c.title === 'Test Result')!
      expect(testResult.channelsOn).toEqual(['Email', 'Push'])
      expect(topics.find(c => c.title === 'Password Changed')!.medias[0]!.status).toBe('LockedOn')
      expect(topics.find(c => c.title === 'Statement')!.requiredForPaperlessBilling).toBe(true)
      expect(topics.find(c => c.title === 'Status Updates')!.additionalItemSection!.options.map(o => o.description))
        .toEqual(['Scheduled', 'Changed', 'Canceled', 'Missed'])
      // Homer never agreed to texts, and the contact read says where email goes.
      expect(result.userAcceptsSms).toBe(false)
      expect(topics.flatMap(c => c.channelsOn)).not.toContain('Text')
      expect(result.contactInformation!.email).toBe('homer.simpson@springfieldnuclear.example.com')
    }, 10_000)

    it('getAccountSettings reads every section', async () => {
      const result = await getAccountSettings(session)
      expect(result.unavailable).toEqual([])
      expect(result.paperless!.billingInfo.statusName).toBe('SignedUp')
      expect(result.paperless!.eobInfo.statusName).toBe('NotEligible')
      expect(result.resultsRelease!.options).toHaveLength(2)
      expect(result.resultsRelease!.chosenRRPreferenceTitle).toBeNull()
      expect(result.security!.twoFactorTOTPOn).toBe(false)
      expect(result.textMessaging!.consentData.shortCodesConsent).toEqual({})
      expect(result.careEverywhere!.isPatientOptedIn).toBe(true)
    }, 15_000)

    // The exact count, not `> 0`: the fixture is 27 documents and MyChart
    // serves 25 per page, so a scraper that asked for the initial load and
    // stopped would pass a loose assertion with 25 of them.
    it('getDocuments walks every page, not just the first', async () => {
      const result = await getDocuments(session)
      expect(result.documents).toHaveLength(27)
    }, 10_000)

    it('getUpcomingOrders returns orders', async () => {
      const result = await getUpcomingOrders(session)
      expect(result.orderList.length).toBeGreaterThan(0)
    }, 10_000)

    // The fields a consumer reads, not just the envelope: the fixture is
    // conformed to the captured shape, so a fixture that set the wrong key
    // would still serve a complete, real-looking response with the name and
    // the due date blank.
    it('getQuestionnaires returns the assigned and optional lists', async () => {
      const result = await getQuestionnaires(session)
      expect(result.assignedQuestionnaires.length).toBeGreaterThan(0)
      expect(result.optionalQuestionnaires.length).toBeGreaterThan(0)
      const assigned = result.assignedQuestionnaires[0]!
      expect(assigned.questionnaire.name).toBeTruthy()
      expect(assigned.dueDateISO).toBeTruthy()
      expect(result.optionalQuestionnaires[0]!.questionnaire.name).toBeTruthy()
    }, 10_000)

    it('getCareJourneys returns care journeys', async () => {
      const result = await getCareJourneys(session)
      expect(result.careJourneys.length).toBeGreaterThan(0)
    }, 10_000)

    it('getActivityFeed returns feed items', async () => {
      const result = await getActivityFeed(session)
      const items = result.singleItemFeedViewModels.flatMap((vm) => [...vm.feedItems, ...vm.todayItems, ...vm.forYouItems])
      expect(items.length).toBeGreaterThan(0)
    }, 10_000)

    it('getEducationMaterials returns materials', async () => {
      const result = await getEducationMaterials(session)
      expect(Array.isArray(result)).toBe(true)
      expect(result.length).toBeGreaterThan(0)
    }, 10_000)

    it('getEhiExportTemplates returns templates', async () => {
      const result = await getEhiExportTemplates(session)
      expect(result.ehieTemplates.length).toBeGreaterThan(0)
    }, 10_000)

    // What a consumer actually reads off a visit. These came back as empty
    // strings on every row (the data was only in PrimaryDate and in keys Epic
    // doesn't have), so a reader of the obvious name saw a blank and concluded
    // the patient had nothing scheduled — and `expect(result).toBeDefined()` on
    // the container is what let that through. So assert on the row.
    //
    // Only that the route serves them, not that they agree with each other:
    // the fixture's internal consistency is owned by
    // fake-mychart/src/data/__tests__/visits.unit.test.ts, which can check it
    // without a second hand-written date parser living here.
    // The standard object keeps MyChart's names, so the same display fields
    // are checked on it — a fixture that shadowed a real field with a blank
    // (the bug #378 fixed) would show up here as an unreadable visit.
    function expectVisitIsReadable(visit: VisitStandard) {
      expect(visit.PrimaryDate).toBeTruthy()
      expect(visit.VisitTypeName).toBeTruthy()
      expect(visit.Instant).toBeTruthy()
      expect(visit.instantISO).toBeTruthy()
      expect(visit.Csn).toBeTruthy()
      expect(visit.PrimaryProviderName || visit.Providers[0]?.Name).toBeTruthy()
      expect(visit.PrimaryDepartment?.Name).toBeTruthy()
    }

    it('upcomingVisits returns visits whose display fields carry the appointment', async () => {
      const result = await upcomingVisits(session)
      expect(result).not.toBeNull()
      expect(result!.visits.length).toBeGreaterThan(0)
      for (const visit of result!.visits) expectVisitIsReadable(visit)
    }, 10_000)

    it('pastVisits returns visits whose display fields carry the encounter', async () => {
      const result = await pastVisits(session)
      expect(result).not.toBeNull()
      expect(result!.visits.length).toBeGreaterThan(0)
      for (const visit of result!.visits) expectVisitIsReadable(visit)
    }, 10_000)

    // The fake enforces the WebAuthn signature counter the way real MyChart
    // does: each passkey assertion must present a counter strictly greater than
    // the last accepted one. This proves (a) the enforcement, and (b) that the
    // shared passkeyLoginWithCounterRetry recovers when the stored counter has
    // fallen behind the server (the bug behind the passkey-login failures shared
    // by the CLI and the Expo app).
    it('enforces the passkey signature counter and recovers via retry', async () => {
      // Register a fresh passkey using the password-authenticated session.
      const credential = await setupPasskey(session)
      expect(credential).not.toBeNull()
      const cred = credential
      expect(cred.signCount).toBe(0)

      // First login advances the server's counter to 1 (assertion sends 0+1).
      const first = await myChartPasskeyLogin({ hostname: HOST, credential: { ...cred }, protocol: 'http' })
      expect(first.state).toBe('logged_in')

      // A stale credential (counter reset to 0) replays counter 1, which the
      // server has already seen — must be rejected.
      const replay = await myChartPasskeyLogin({ hostname: HOST, credential: { ...cred, signCount: 0 }, protocol: 'http' })
      expect(replay.state).toBe('invalid_login')

      // The retry helper bumps the counter (sends 2 > 1) and recovers, leaving
      // the credential at the accepted value for the caller to persist.
      const retryCred = { ...cred, signCount: 0 }
      const recovered = await passkeyLoginWithCounterRetry(
        (c) => myChartPasskeyLogin({ hostname: HOST, credential: c, protocol: 'http' }),
        retryCred,
      )
      expect(recovered.state).toBe('logged_in')
      expect(retryCred.signCount).toBe(2)
    }, 15_000)

    // Regression test for issue #189: pastVisits must follow MyChart's
    // LoadPast pagination (HasMoreData + SerializedIndex) rather than stopping
    // after the first page. The fake serves 22 visits at the real MyChart page
    // size of 10, so a correct implementation walks 3 pages and returns all of
    // them.
    it('pastVisits paginates past the first page and returns the full history', async () => {
      const result = await pastVisits(session)
      expect(result).not.toBeNull()

      // 22 fixture visits — far more than a single 10-visit page would yield.
      expect(result!.count).toBe(22)
      expect(result!.visits.length).toBe(22)

      // The oldest visit (CSN-HOMER-023, only reachable on the third page)
      // confirms we didn't stop early at the first or second page.
      const csns = result!.visits.map(v => v.Csn)
      expect(csns).toContain('CSN-HOMER-023')

      // No org should still be flagged as having more data once we've drained it.
      expect(result!.hasOlderVisits).toBe(false)
    }, 10_000)

    it('getVisitNotes returns the 3 ED notes for the Donut Incident visit', async () => {
      const result = (await getVisitNotes(session, 'CSN-HOMER-003'))!
      expect(result.csn).toBe('CSN-HOMER-003')
      expect(result.lrpID).toBe('LRP-HOMER-003')
      expect(result.depPhoneNumber).toBe('555-0123')
      expect(result.noteList.length).toBe(3)
      const titles = result.noteList.map(n => n.displayName ?? '').sort((a, b) => a.localeCompare(b))
      expect(titles).toEqual(['Discharge Summary', 'ED Provider Note', 'ED Triage Note'])

      // The standard object keeps MyChart's wire casing (hnoID/hnoDAT/magicID);
      // regression-proof that nothing renames them.
      const triage = result.noteList.find(n => n.displayName === 'ED Triage Note')!
      expect(triage.hnoID).toBe('HNO-HOMER-003-A')
      expect(triage.hnoDAT).toBe('67890')
      expect(triage.iso).toBe('2025-11-20T14:15:00Z')
      expect(triage.isAddendum).toBe(false)
      expect(triage.isNoteSensitive).toBe(false)
      expect(triage.provider.name).toBe('Nick Riviera, MD')
      expect(triage.provider.magicID).toBe('PROV-NICK')
    }, 10_000)

    it('getVisitNotes returns an empty list for a visit with no notes', async () => {
      const result = (await getVisitNotes(session, 'CSN-HOMER-004'))!
      expect(result.csn).toBe('CSN-HOMER-004')
      expect(result.noteList.length).toBe(0)
    }, 10_000)

    it('getNoteContent returns the ED Provider note body', async () => {
      const notes = (await getVisitNotes(session, 'CSN-HOMER-003'))!
      const provNote = notes.noteList.find(n => n.displayName === 'ED Provider Note')
      expect(provNote).toBeDefined()
      const content = (await getNoteContent(session, {
        csn: 'CSN-HOMER-003',
        lrpId: notes.lrpID!,
        hnoId: provNote!.hnoID!,
        hnoDat: provNote!.hnoDAT!,
      }))!
      // Markup never leaves raw: the standard object carries the text only.
      expect(content.reportContentText).toContain('Nick Riviera')
      expect(content.reportContentText).toContain('gastric distention')
      expect(content.reportContentText).not.toContain('<')
    }, 10_000)

    it('getVisitAVS returns the AVS for the annual physical', async () => {
      const result = (await getVisitAVS(session, 'CSN-HOMER-002'))!
      expect(result.reportContentText).toContain('After Visit Summary')
      expect(result.reportContentText).toContain('Hibbert')
      expect(result.reportContentText).toContain('Annual Physical')
      expect(result.reportContentText).toContain('- Weight management')
    }, 10_000)

    it('getVisitAVS returns the radiation-screening AVS for CSN-HOMER-004', async () => {
      const result = (await getVisitAVS(session, 'CSN-HOMER-004'))!
      expect(result.reportContentText).toContain('Radiation Exposure Screening')
      expect(result.reportContentText).toContain('Sector 7G')
    }, 10_000)

    it('listLabResults returns lab results', async () => {
      const result = await listLabResults(session)
      expect(result.orders.length).toBeGreaterThan(0)
    }, 30_000)

    it('listLabResults returns distinct details per lab order, not one panel repeated', async () => {
      const result = await listLabResults(session)

      const names = result.orders.map(r => r.orderName)
      expect(names).toContain('Comprehensive Metabolic Panel')
      expect(names).toContain('Lipid Panel')
      expect(names).toContain('Complete Blood Count')

      const cmp = result.orders.find(r => r.orderName === 'Comprehensive Metabolic Panel')
      const lipid = result.orders.find(r => r.orderName === 'Lipid Panel')
      const cbc = result.orders.find(r => r.orderName === 'Complete Blood Count')
      expect(cmp!.key).toBe('RES-CMP')
      expect(lipid!.key).toBe('RES-LIPID')
      expect(cbc!.key).toBe('RES-CBC')

      const componentNames = (r: typeof cmp) => r!.results[0]!.resultComponents.map(c => c.componentInfo.name)
      expect(componentNames(cmp)).toContain('Glucose')
      expect(componentNames(lipid)).toContain('Total Cholesterol')
      expect(componentNames(cbc)).toContain('Hemoglobin')
    }, 30_000)

    it('listConversations returns conversations, inlining only the newest page of each', async () => {
      const result = await listConversations(session)
      const conversations = result.conversations
      expect(conversations.length).toBeGreaterThan(0)

      // Real MyChart inlines at most five messages per thread and flags the
      // rest with hasMoreMessages; the long fixture thread is the one that
      // makes a client page.
      const long = conversations.find(c => c.hthId === 'CONV-003')!
      expect(long.messages).toHaveLength(5)
      expect(long.hasMoreMessages).toBe(true)
      const short = conversations.find(c => c.hthId === 'CONV-001')!
      expect(short.hasMoreMessages).toBe(false)

      // Names live in the users / viewers maps, never on the message itself;
      // the processor resolves them onto `senderName`.
      expect(long.messages.every(m => m.senderName !== '')).toBe(true)
    }, 10_000)

    it('getConversationMessages pages past the listing to return the whole thread', async () => {
      const result = (await getConversationMessages(session, 'CONV-003'))!

      expect(result.hthId).toBe('CONV-003')
      expect(result.subject).toBe('Back pain after the bowling tournament')
      // Eight messages, five to a page — the listing alone would have shown five.
      expect(result.messages.map(m => m.wmgId)).toEqual([
        'MSG-010', 'MSG-011', 'MSG-012', 'MSG-013', 'MSG-014', 'MSG-015', 'MSG-016', 'MSG-017',
      ])
      expect(result.messages.every((m, i) => i === 0 || (result.messages[i - 1]!.deliveryInstantISO ?? '') <= (m.deliveryInstantISO ?? ''))).toBe(true)

      // Sender names come from the users / viewers maps, with the thread's
      // userOverrideNames winning for the imaging department.
      expect(result.messages[0]!.senderName).toBe('Homer Simpson')
      expect(result.messages[0]!.isFromPatient).toBe(true)
      expect(result.messages[1]!.senderName).toBe('Julius Hibbert, MD')
      expect(result.messages[1]!.isFromPatient).toBe(false)
      expect(result.messages[4]!.senderName).toBe('Springfield Spine Clinic')
      expect(result.messages.every(m => m.bodyText !== '' && m.deliveryInstantISO)).toBe(true)
    }, 15_000)

    it('getConversationMessages returns a short thread in one page', async () => {
      const result = (await getConversationMessages(session, 'CONV-002'))!
      expect(result.subject).toBe('Discount Surgery Consultation')
      expect(result.messages.map(m => m.wmgId)).toEqual(['MSG-004', 'MSG-005', 'MSG-006'])
    }, 10_000)

    // GetConversationDetails answers an unknown id with 200 and a literal null,
    // not an error status — so this is the case a status-only check waves
    // through and then reports as a conversation with nothing in it. The
    // scraper passes the null through; the capability turns it into an error.
    it('getConversationMessages passes an unknown conversation id through as null, and the capability refuses it', async () => {
      expect(await getConversationMessages(session, 'CONV-DOES-NOT-EXIST')).toBeNull()
      await expect(executeCapability(session, 'get_message_thread', { conversation_id: 'CONV-DOES-NOT-EXIST' })).rejects.toThrow(
        /No conversation CONV-DOES-NOT-EXIST/,
      )
    }, 10_000)

    it('getBillingHistory returns billing data', async () => {
      const result = await getBillingHistory(session)
      expect(result.accounts.length).toBeGreaterThan(0)
      expect(result.accounts[0]!.visits.length).toBeGreaterThan(0)
    }, 30_000)

    it('hydrates the lazy-loaded charge rows instead of reporting their placeholder $0.00', async () => {
      const visits = (await getBillingHistory(session)).accounts[0]!.visits

      // GetVisits returns these two as stubs: "Visit at " and $0.00 in every
      // amount column. GetMoreVisits is what turns them into real charges.
      const hydrated = visits.filter((v) => v.StartDateDisplay === 'Mar 14, 2025' || v.StartDateDisplay === 'Aug 2, 2024')
      expect(hydrated).toHaveLength(2)
      expect(hydrated.map((v) => v.ChargeAmount).sort((a, b) => String(a).localeCompare(String(b)))).toEqual(['$325.00', '$450.00'])
      for (const v of hydrated) expect(v.Description).not.toBe('Visit at ')

      // Nothing anywhere still carries the fabricated placeholder.
      expect(JSON.stringify(visits)).not.toContain('Visit at ')

      // The line items come with it, and the CPT code is readable text rather
      // than the markup MyChart buries it in.
      const pt = hydrated.find((v) => v.StartDateDisplay === 'Mar 14, 2025')!
      expect(pt.ProcedureList.map((p) => p.DescriptionText)).toContain('Therapeutic Exercise - 97110 (CPT®)')
      expect(JSON.stringify(pt)).not.toContain('<span')
      expect(pt.CoverageInfoList[0]!.Copay).toBe('$90.00')

      // No row survives as a stub, so no amount a caller reads is a
      // placeholder — the hydrated rows come back keyed by the plain account
      // number, not the encrypted handle they were asked for under.
      const account = (await getBillingHistory(session)).accounts[0]!
      expect(account.visits.map((v) => v.HospitalAccountId)).toContain('HS-742-002')
      expect(account.visits.every((v) => v.ChargeAmount !== '$0.00')).toBe(true)
    }, 30_000)

    it('keeps the rows that loaded when MyChart answers one stub with nothing, and says so', async () => {
      const result = await getBillingHistory(session)
      const account = result.accounts[0]!

      // The fixture's third stub gets `Success: true` and an empty list back,
      // as a live instance answered 2 of its 15. Everything else still loads.
      expect(account.visits.map((v) => v.StartDateDisplay)).toEqual(expect.arrayContaining(['Jan 10, 2026', 'Mar 14, 2025', 'Aug 2, 2024']))
      expect(account.unloadedVisits).toEqual([{
        category: 'UnifiedVisitList', StartDate: 66900, StartDateDisplay: 'Mar 1, 2024',
        BillingSystemDisplay: 'Hospital Services', reason: 'returned_empty',
      }])
      expect(account.amountDueNumber).not.toBeNull()
      expect(result.notice).toContain('1 of 4 charge rows')
      expect(result.notice).toContain('Mar 1, 2024')
    }, 30_000)

    it('getImagingResults returns X-ray and CT studies with report text', async () => {
      const result = await getImagingResults(session)
      expect(result.orders.length).toBeGreaterThanOrEqual(2)

      // X-ray result: the report lives in the study narrative, the pictures
      // behind the image_id (which encodes the fdi/ord pair; the single-use
      // SAML URL is raw-only).
      const xray = await imagingOrder(session, 'XR')
      const xrayText = xray.order.results.map(r => `${r.studyResult.narrative.contentAsString}\n${r.reportContentText}`).join('\n')
      expect(xrayText).toContain('Calvarium')
      expect(xray.fdiContext.fdi).toBe('FDI-XRAY-001')
      expect(xray.order.hasViewableImages).toBe(true)
      expect(await getImageViewerSamlUrl(session, xray.fdiContext)).not.toBeNull()

      // CT result
      const ct = await imagingOrder(session, 'CT')
      const ctText = ct.order.results.map(r => `${r.studyResult.narrative.contentAsString}\n${r.reportContentText}`).join('\n')
      expect(ctText).toContain('crayon')
      expect(ct.fdiContext.fdi).toBe('FDI-CT-001')

      // Both results post the same reportID (a report template); only the
      // order variables pick the report. A join on reportID alone hands the CT
      // the X-ray's report and mints its image_id from the X-ray's context.
      const xrayReport = xray.order.results.map(r => r.reportContentText).join('\n')
      expect(xrayReport).toContain('XR Skull 2 Views')
      expect(xrayReport).not.toContain('CT Head')
      const ctReport = ct.order.results.map(r => r.reportContentText).join('\n')
      expect(ctReport).toContain('CT Head without Contrast')
      expect(ctReport).not.toContain('XR Skull')
      expect(ct.fdiContext.ord).toBe('ORD-CT-001')
    }, 30_000)

    it('followSamlChain reaches eUnity viewer', async () => {
      // Get imaging result with FDI context
      const xray = await imagingOrder(session, 'XR')
      const saml = await getImageViewerSamlUrl(session, xray.fdiContext)
      expect(saml).not.toBeNull()

      const handoff = await followSamlChain(session, saml!.samlUrl)
      expect(handoff).not.toBeNull()
      // The vendor the chain landed on is the whole point of the discriminant:
      // anything but 'eunity' means the downloader cannot read this study.
      expect(handoff!.kind).toBe('eunity')
      const viewerSession = handoff as Extract<typeof handoff, { kind: 'eunity' }>
      expect(viewerSession.viewerUrl).toContain('/e/viewer')
      // jsessionId may be empty if Set-Cookie isn't propagated via fetch
      expect(viewerSession.jsessionId).toBeDefined()
      // Viewer body should contain study params
      expect(viewerSession.viewerBody).toContain('accessionNumber')
    }, 30_000)

    it('downloadImagingStudyDirect downloads X-ray CLO image data', async () => {
      const xray = await imagingOrder(session, 'XR')

      const result = await downloadImagingStudyDirect(
        session,
        xray.fdiContext,
        'Homer Skull XRay',
        '/tmp/fake-mychart-test-images',
        { skipFileWrite: true },
      )

      expect(result.studyName).toBe('Homer Skull XRay')
      expect(result.errors).toHaveLength(0)
      expect(result.images.length).toBeGreaterThan(0)
      const img = result.images[0]
      expect(img!.format).toBe('CLHAAR')
      expect(img!.pixelData).toBeDefined()
      expect(img!.pixelData!.length).toBeGreaterThan(0)
    }, 60_000)

    it('downloadImagingStudyDirect downloads CT multi-slice images', async () => {
      const ct = await imagingOrder(session, 'CT')

      const result = await downloadImagingStudyDirect(
        session,
        ct.fdiContext,
        'Homer CT Head',
        '/tmp/fake-mychart-test-ct',
        { skipFileWrite: true },
      )

      expect(result.studyName).toBe('Homer CT Head')
      expect(result.errors).toHaveLength(0)
      // CT should have multiple images (multi-slice)
      expect(result.images.length).toBeGreaterThan(2)
      // All should be CLHAAR format
      for (const img of result.images) {
        expect(img.format).toBe('CLHAAR')
        expect(img.pixelData).toBeDefined()
        expect(img.pixelData!.length).toBeGreaterThan(0)
      }
      // Should have multiple series
      expect(result.seriesList).toBeDefined()
      expect(result.seriesList!.length).toBeGreaterThanOrEqual(2)
      // The fake mirrors real eUnity: the study metadata carries a
      // "SeriesSelector" pseudo-series (the viewer's UI construct), but its
      // instances answer CLOERROR and must never come back as images.
      const pseudo = result.seriesList!.find((s) => s.description === 'SeriesSelector')
      expect(pseudo).toBeDefined()
      expect(pseudo!.instanceCount).toBe(3)
      for (const img of result.images) {
        expect(img.seriesDescription).not.toBe('SeriesSelector')
      }
    }, 60_000)

    it('CT slices carry per-instance wrappers that sort them anatomically', async () => {
      const ct = await imagingOrder(session, 'CT')
      const result = await downloadImagingStudyDirect(
        session,
        ct.fdiContext,
        'Homer CT Head',
        '/tmp/fake-mychart-test-ct-order',
        { skipFileWrite: true },
      )
      expect(result.errors).toHaveLength(0)

      // A real eUnity server answers CLOWRAPPER per *instance*, not per
      // series, so each slice carries its own position.
      const axialBase = '1.3.51.0.7.100000001.11111.22222.33333.44444.55555.66666'
      const axial = result.images.filter(i => i.seriesDescription === 'AXIAL')
      expect(axial.length).toBe(5)
      expect(new Set(axial.map(i => Buffer.from(i.wrapperData!).toString('base64'))).size).toBe(5)

      // The fake serves AXIAL z DESCENDING against instance number, so
      // anatomical order is the reverse of instance order — a sort that
      // silently no-ops (wrappers stop decoding, positions stop being read)
      // fails right here.
      const sortedAxial = sortImagesByPatientPosition(axial)
      expect(sortedAxial.map(i => i.instanceUID)).toEqual(
        [5, 4, 3, 2, 1].map(n => `${axialBase}.${n}`),
      )
      expect(sortedAxial.map(i => readPatientPosition(i.wrapperData!)!.z)).toEqual([40, 80, 120, 160, 200])

      // BONE RECON runs z ASCENDING with instance number — the other
      // direction, where a correct sort is a no-op. Asserting it too is what
      // separates "sorted anatomically" from "reversed unconditionally".
      const boneBase = '1.3.51.0.7.200000002.77777.88888.99999.11111.22222.33333'
      const bone = result.images.filter(i => i.seriesDescription === 'BONE RECON')
      expect(bone.length).toBe(3)
      expect(sortImagesByPatientPosition(bone).map(i => i.instanceUID)).toEqual(
        [1, 2, 3].map(n => `${boneBase}.${n}`),
      )

      // SCOUT is a projection image served from the shared per-series wrapper
      // — no patient position, and the sort must leave it alone.
      const scout = result.images.find(i => i.seriesDescription === 'SCOUT')
      expect(readPatientPosition(scout!.wrapperData!)).toBeNull()
    }, 60_000)

    it('CT wrappers decode the constructs only real wrappers carry', async () => {
      // The AXIAL wrappers additionally carry a byte-array VOI LUT,
      // externalizable ArrayCollection overlays, and ImagePhaseInfo -1
      // sentinels. Each is a decode path the flat scalar wrappers never
      // reach, and all three must survive the strict reader.
      const ct = await imagingOrder(session, 'CT')
      const result = await downloadImagingStudyDirect(
        session,
        ct.fdiContext,
        'Homer CT Head',
        '/tmp/fake-mychart-test-ct-rich',
        { skipFileWrite: true },
      )

      const axial = result.images.find(i => i.seriesDescription === 'AXIAL')!
      const tree = new Amf3Reader(
        inflateSync(Buffer.from(axial.wrapperData!).subarray(16)),
      ).readValue() as {
        voiLut: { lut: unknown; elements: number }
        annotationOverlay: { bottomLeft: { __class: string; value: string[] } }
        imagePhaseInfo: { inStackPositionNumber: number; numberOfTemporalPositions: number }
      }

      // VOI LUT table arrives as an AMF3 byte array.
      expect(Buffer.isBuffer(tree.voiLut.lut)).toBe(true)
      expect(tree.voiLut.elements).toBe(4096)
      // Overlays arrive inside externalizable ArrayCollection nodes.
      expect(tree.annotationOverlay.bottomLeft.__class).toBe('flex.messaging.io.ArrayCollection')
      expect(tree.annotationOverlay.bottomLeft.value).toContain('SE #: %SERIES_NUMBER%')
      // Sentinels sign-extend to -1, not 536870911.
      expect(tree.imagePhaseInfo.inStackPositionNumber).toBe(-1)
      expect(tree.imagePhaseInfo.numberOfTemporalPositions).toBe(-1)

      // And parseWrapper still reads the display metadata through all of it.
      expect(parseWrapper(Buffer.from(axial.wrapperData!)).photometric).toBe('MONOCHROME2')
    }, 60_000)
  })
}

// Leave the server in its default shape for anything that runs after this file.
afterAll(async () => {
  await setMountMode(HOST, 'prefixed')
})
