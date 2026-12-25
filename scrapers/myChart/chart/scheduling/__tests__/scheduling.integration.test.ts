// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Booking and rescheduling against fake-mychart, end to end: the slot search,
 * reserve, review, schedule, and Upcoming Visits as the receipt.
 *
 * The fake-mychart Next.js server must be running on localhost:4000 (or
 * FAKE_MYCHART_HOST). Locally: `cd fake-mychart && PORT=4000 bun run dev`.
 */

import { describe, it, expect, beforeAll } from 'bun:test'
import type { MyChartRequest } from '../../../core/myChartRequest'
import { myChartUserPassLogin } from '../../../auth/login'
import { resetFakeMyChart } from '../../../__tests__/fake-mychart/mountMode'
import { upcomingVisits } from '../../visits/visits'
import { fetchAppointmentSlotsRaw, fetchSchedulingOptionsRaw, scheduleAppointment } from '../scheduling'
import { cancelAppointment } from '../cancelAppointment'
import { appointmentSlotsProcessor, schedulingOptionsProcessor } from '../scheduling.processor'

const HOST = process.env.FAKE_MYCHART_HOST ?? 'localhost:4000'
const FOLLOW_UP = { providerId: 'PROV-HIBBERT', reasonForVisitId: 'RFV-FOLLOW-UP' }
const DAY_MS = 86_400_000

async function openSlots(session: MyChartRequest, options: { reschedule?: string; maxPages?: number } = {}) {
  const raw = await fetchAppointmentSlotsRaw(session, {
    ...(options.reschedule ? { rescheduleCsn: options.reschedule } : FOLLOW_UP),
    maxPages: options.maxPages ?? 2,
  })
  return appointmentSlotsProcessor.standard(raw).slots
}

async function upcomingCsns(session: MyChartRequest): Promise<string[]> {
  return ((await upcomingVisits(session))?.visits ?? []).map((v) => v.Csn ?? '')
}

describe('self-scheduling: book, reschedule and cancel', () => {
  let session: MyChartRequest

  beforeAll(async () => {
    await resetFakeMyChart(HOST)
    const result = await myChartUserPassLogin({ hostname: HOST, user: 'homer', pass: 'donuts123', protocol: 'http' })
    expect(result.state).toBe('logged_in')
    session = result.mychartRequest
  }, 30_000)

  it('lists who can be booked online and for what', async () => {
    const { providers } = schedulingOptionsProcessor.standard(await fetchSchedulingOptionsRaw(session))
    expect(providers.map((p) => p.ID)).toEqual(['PROV-HIBBERT'])
    expect(providers[0]!.departments.map((d) => d.ID)).toEqual(['DEP-SGH-PRIMARY'])
    expect(providers[0]!.reasonsForVisit.map((r) => [r.Id, r.visitTypeName])).toEqual([
      ['RFV-FOLLOW-UP', 'Follow Up Appointment'],
      ['RFV-VIDEO', 'Video Visit'],
      ['RFV-PHYSICAL', 'Annual Physical'],
    ])
  }, 30_000)

  it('pages forward week by week to the first openings, through the decision tree', async () => {
    const slots = await openSlots(session)
    expect(slots.length).toBeGreaterThan(0)
    const first = Date.parse(slots[0]!.DisplayDateTimeUtc!)
    // The clinic is booked solid for three weeks; two pages cover two weekly windows.
    expect(first).toBeGreaterThan(Date.now() + 20 * DAY_MS)
    expect(Date.parse(slots.at(-1)!.DisplayDateTimeUtc!) - first).toBeLessThan(14 * DAY_MS)
    expect(slots[0]).toMatchObject({ ProviderId: 'PROV-HIBBERT', DepartmentId: 'DEP-SGH-PRIMARY', VisitTypeId: 'VT-FOLLOW-UP', LengthInMinutes: 15 })
    expect(slots[0]!.TimeString).toMatch(/^\d{1,2}:\d{2} [AP]M$/)
  }, 30_000)

  let bookedCsn = ''
  let bookedAt = ''

  it('will not book without the comments MyChart requires, and books nothing', async () => {
    const [slot] = await openSlots(session, { maxPages: 1 })
    const before = await upcomingCsns(session)
    await expect(scheduleAppointment(session, { ...FOLLOW_UP, slotStartUtc: slot!.DisplayDateTimeUtc! }))
      .rejects.toMatchObject({ code: 'MYCHART_SCHEDULING_DETAILS_REQUIRED' })
    expect(await upcomingCsns(session)).toEqual(before)
  }, 30_000)

  it('books a slot, and Upcoming Visits lists it while the search stops offering it', async () => {
    const [slot] = await openSlots(session, { maxPages: 1 })
    const { result } = await scheduleAppointment(session, {
      ...FOLLOW_UP,
      slotStartUtc: slot!.DisplayDateTimeUtc!,
      comments: 'Follow-up on blood pressure',
    })
    expect(result).toMatchObject({
      rescheduled: false,
      visitTypeName: 'Follow Up Appointment',
      providerName: 'Julius Hibbert, MD',
      departmentName: 'Springfield General Hospital',
      DisplayDateTimeUtc: slot!.DisplayDateTimeUtc,
    })
    expect(result.upcomingVisit).toMatchObject({ Csn: result.csn, CanReschedule: true })
    bookedCsn = result.csn
    bookedAt = slot!.DisplayDateTimeUtc!

    expect(await upcomingCsns(session)).toContain(bookedCsn)
    expect((await openSlots(session, { maxPages: 1 })).map((s) => s.DisplayDateTimeUtc)).not.toContain(bookedAt)
    await expect(scheduleAppointment(session, { ...FOLLOW_UP, slotStartUtc: bookedAt, comments: 'again' }))
      .rejects.toMatchObject({ code: 'MYCHART_SLOT_UNAVAILABLE' })
  }, 30_000)

  it('moves the booked appointment, and the old time leaves the calendar', async () => {
    const target = (await openSlots(session, { reschedule: bookedCsn })).find((s) => s.DisplayDateTimeUtc !== bookedAt)!
    const { result } = await scheduleAppointment(session, {
      rescheduleCsn: bookedCsn,
      slotStartUtc: target.DisplayDateTimeUtc!,
      comments: 'An afternoon works better',
    })
    expect(result).toMatchObject({ rescheduled: true, originalStillListed: false, DisplayDateTimeUtc: target.DisplayDateTimeUtc })
    expect(result.csn).not.toBe(bookedCsn)

    const csns = await upcomingCsns(session)
    expect(csns).toContain(result.csn)
    expect(csns).not.toContain(bookedCsn)
  }, 30_000)

  it('moves a visit that was on the calendar before, keeping its visit type', async () => {
    const [target] = await openSlots(session, { reschedule: 'CSN-HOMER-001', maxPages: 1 })
    const { result } = await scheduleAppointment(session, {
      rescheduleCsn: 'CSN-HOMER-001',
      slotStartUtc: target!.DisplayDateTimeUtc!,
      comments: 'Need a later date',
    })
    expect(result).toMatchObject({ rescheduled: true, visitTypeName: 'Annual Physical', originalStillListed: false })
    expect(await upcomingCsns(session)).not.toContain('CSN-HOMER-001')
  }, 30_000)

  it('cancels a booked appointment: Upcoming Visits stops listing it and its time is offered again', async () => {
    const [slot] = await openSlots(session, { maxPages: 1 })
    const { result: booked } = await scheduleAppointment(session, { ...FOLLOW_UP, slotStartUtc: slot!.DisplayDateTimeUtc!, comments: 'To cancel' })
    expect((await upcomingVisits(session))?.visits.find((v) => v.Csn === booked.csn)?.CanDirectlyCancel).toBe(true)

    const { result } = await cancelAppointment(session, { csn: booked.csn, comments: 'Feeling better' })
    expect(result).toMatchObject({
      csn: booked.csn,
      cancelled: [{ Csn: booked.csn, VisitTypeName: 'Follow Up Appointment', PrimaryProviderName: 'Julius Hibbert, MD' }],
      linkedAppointments: [],
    })
    expect(await upcomingCsns(session)).not.toContain(booked.csn)
    expect((await openSlots(session, { maxPages: 1 })).map((s) => s.DisplayDateTimeUtc)).toContain(slot!.DisplayDateTimeUtc)
  }, 30_000)
})
