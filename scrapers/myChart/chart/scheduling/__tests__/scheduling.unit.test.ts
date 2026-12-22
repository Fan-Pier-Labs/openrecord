// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect } from 'bun:test'
import { MyChartRequest } from '../../../core/myChartRequest'
import {
  bookableReasons,
  fetchAppointmentSlotsRaw,
  fetchSchedulingOptionsRaw,
  scheduleAppointment,
  slotRequestObject,
} from '../scheduling'
import { appointmentSlotsProcessor, schedulingOptionsProcessor } from '../scheduling.processor'
import type { GetSchedulingWorkflowData, SchedulingSlot } from '../mychart.types'

const TOKEN_PAGE = '<input name="__RequestVerificationToken" value="csrf_token" />'
const PAIR = { ProviderId: 'PROV-1', DepartmentId: 'DEP-1', IsTeamMember: false }
const SLOT_ISO = '2027-03-09T14:30:00Z'
const SLOT_MS = Date.parse(SLOT_ISO)

/** The always-present error block: real reserve/review/schedule answers fill it in on success too. */
const OOPS = { ErrorCode: '', ErrorMessage: [], PatientFriendlyErrorMessage: ['We weren\'t able to schedule that right now.'] }

function workflowData(overrides: Partial<GetSchedulingWorkflowData> = {}): GetSchedulingWorkflowData {
  return {
    WorkflowSettings: { ShowInsuranceVerificationStep: true, RequireRescheduleReason: false, RescheduleReasons: [] },
    Providers: [{ ID: 'PROV-1', Name: 'Dr. Example', Specialties: [{ Title: 'Internal Medicine' }] }],
    Departments: [{ ID: 'DEP-1', Name: 'Example Clinic', Address: ['1 Main St'], PhoneNumber: '555-0100' }],
    ProviderDepartmentPairs: [PAIR, { ProviderId: 'PROV-OTHER', DepartmentId: 'DEP-1' }],
    ReasonsForVisit: [
      { Id: 'RFV-FU', Title: 'Follow-up', CategoryValue: '10', CanDirectSchedule: true, DefaultVisitTypeId: 'VT-FU', DirectProviderDepartmentPairIDs: ['PROV-1^DEP-1'] },
      { Id: 'RFV-REQ', Title: 'Request only', CanDirectSchedule: false, DefaultVisitTypeId: 'VT-FU', DirectProviderDepartmentPairIDs: ['PROV-1^DEP-1'] },
      { Id: 'RFV-ELSEWHERE', Title: 'Another provider', CanDirectSchedule: true, DefaultVisitTypeId: 'VT-FU', DirectProviderDepartmentPairIDs: ['PROV-OTHER^DEP-1'] },
    ],
    VisitTypes: [{ ID: 'VT-FU', DisplayName: 'Follow Up Appointment', DefaultTelehealthMode: 1, DecisionTreeId: 'TREE-1' }],
    OriginalAppointmentInfo: { Dat: null, SingleReasonForVisitId: null },
    ...overrides,
  }
}

function slot(iso = SLOT_ISO): SchedulingSlot {
  const ms = Date.parse(iso)
  return {
    ProviderId: 'PROV-1', DepartmentId: 'DEP-1', VisitTypeId: 'VT-FU', SlotProviderIds: [],
    DisplayDateTimeUtc: iso, DateTime: `/Date(${ms})/`, Dte: 68003, DateString: 'Tuesday March 9, 2027', TimeString: '9:30 AM',
    TimeZoneMarker: 'EST', LengthInMinutes: 15, IsApptSrchHeld: true, IsPreselected: false, IsRequest: false, VisitIndex: 1,
  }
}

function slotsPage(slots: SchedulingSlot[], window: [number, number], stop = false) {
  return {
    Solutions: slots.map((s) => ({ Slots: [s], HasPassedFilterCheck: true })),
    ErrorCode: null,
    ContinueInfo: { State: 1, SearchRangeStartDte: window[0], SearchRangeEndDte: window[1], NextProviderIndex: '', IsStopSearch: stop },
  }
}

const REVIEW = {
  Success: true, Error: OOPS, Appointments: [{ CSN: '' }],
  CommentsSettings: { AreCommentsAllowed: true, AreCommentsRequired: true, MaxCommentsLength: 500 },
}

/** A canned body, or a function of the posted form and the call's index on that path. */
type Answer = unknown
type Call = { method: string; path: string; form: URLSearchParams; headers: Headers }

/** A transport that answers by path (query stripped), recording every call. */
function routedRequest(routes: Record<string, Answer>) {
  const req = new MyChartRequest('mychart.example.com')
  req.firstPathPart = 'MyChart'
  const calls: Call[] = []
  req.transport = async (url: string, init?: RequestInit) => {
    const path = new URL(url).pathname.replace(/^\/MyChart/, '')
    const form = new URLSearchParams(typeof init?.body === 'string' ? init.body : '')
    calls.push({ method: init?.method ?? 'GET', path, form, headers: new Headers(init?.headers) })
    if (path === '/Scheduling' || path === '/Visits/VisitsList') {
      return new Response(TOKEN_PAGE, { headers: { 'content-type': 'text/html' } })
    }
    const answer = routes[path]
    if (answer === undefined) throw new Error(`unexpected request ${path}`)
    const body = typeof answer === 'function' ? (answer as (f: URLSearchParams, n: number) => unknown)(form, calls.filter((c) => c.path === path).length) : answer
    return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } })
  }
  return { req, calls }
}

/** Every route a successful booking takes, each overridable. */
function bookingRoutes(overrides: Record<string, Answer> = {}): Record<string, Answer> {
  return {
    '/Scheduling/GetSchedulingWorkflowData': workflowData(),
    '/DecisionTrees/DecisionTree/NextStep': { TraversalInfo: { IsTraversalComplete: true, TreeAnswerID: 'ANSWER-1' } },
    '/Scheduling/EvaluateQuestionnaireAnswers': { StopScheduling: false, Instructions: '<p>Arrive early.</p>' },
    '/Scheduling/GetSlots': slotsPage([slot()], [68003, 68009]),
    '/Scheduling/ReserveAppointment': { IsSuccess: true, Error: OOPS, Reservations: [{ ReservationKey: 'RES-1', ReservationExpirationTimeString: '2:23 PM' }] },
    '/Scheduling/ReviewAppointment': REVIEW,
    '/Scheduling/ScheduleAppointment': { ...REVIEW, Appointments: [{ CSN: 'CSN-NEW' }] },
    '/Visits/VisitsList/LoadUpcoming': {
      LaterVisitsList: [{ Csn: 'CSN-NEW', Instant: `/Date(${SLOT_MS})/`, PrimaryProviderName: 'Dr. Example', VisitTypeName: 'Follow Up Appointment', CanReschedule: true }],
      NextNDaysVisits: [], InProgressVisits: [],
    },
    ...overrides,
  }
}

const BOOK = { providerId: 'PROV-1', reasonForVisitId: 'RFV-FU', slotStartUtc: SLOT_ISO, comments: 'Follow-up as asked' }

describe('bookableReasons', () => {
  it('keeps only reasons that book this provider directly, with the pairs each covers', () => {
    const out = bookableReasons(workflowData(), 'PROV-1')
    expect(out.map((o) => [o.reason.Id, o.pairs])).toEqual([['RFV-FU', [PAIR]]])
    expect(bookableReasons(workflowData(), 'PROV-OTHER').map((o) => o.reason.Id)).toEqual(['RFV-ELSEWHERE'])
    expect(bookableReasons(workflowData(), 'PROV-NOBODY')).toEqual([])
  })
})

describe('slotRequestObject', () => {
  it('sends back the fields Epic\'s Slot.toRawRequestObject names, false flags as null', () => {
    const sent = slotRequestObject({ ...slot(), EncryptedDte: 'not sent', Hour: 9 } as SchedulingSlot)
    expect(Object.keys(sent)).toEqual([
      'VisitTypeId', 'DepartmentId', 'ProviderId', 'SlotProviderIds', 'DateTime', 'Dte', 'InternalStartTime', 'ArrivalTime',
      'ArrivalDteUtc', 'ArrivalTimeUtc', 'StartTime', 'LengthInMinutes', 'ReservationExpirationTimeString', 'ReservationKey',
      'TimeString', 'DateString', 'TimeZoneMarker', 'PrimaryProvLengthInMin', 'IsApptSrchHeld', 'VisitIndex', 'IsPreselected',
      'ClientDatabaseMinuteOffset', 'IsRequest', 'TelehealthMode',
    ])
    expect(sent).toMatchObject({ SlotProviderIds: null, IsApptSrchHeld: true, IsPreselected: null, IsRequest: null, ReservationKey: null })
  })
})

describe('fetchSchedulingOptionsRaw', () => {
  it('reads the workflow data with the page token and joins reasons to providers', async () => {
    const { req, calls } = routedRequest(bookingRoutes())
    const raw = await fetchSchedulingOptionsRaw(req)
    const post = calls.find((c) => c.path === '/Scheduling/GetSchedulingWorkflowData')!
    expect(post.headers.get('__RequestVerificationToken')).toBe('csrf_token')
    expect(post.headers.get('Content-Type')).toContain('application/x-www-form-urlencoded')

    const standard = schedulingOptionsProcessor.standard(raw)
    expect(standard.providers[0]).toEqual({
      ID: 'PROV-1', Name: 'Dr. Example', Specialties: ['Internal Medicine'],
      departments: [{ ID: 'DEP-1', Name: 'Example Clinic', Address: ['1 Main St'], PhoneNumber: '555-0100' }],
      reasonsForVisit: [{ Id: 'RFV-FU', Title: 'Follow-up', visitTypeName: 'Follow Up Appointment' }],
    })
    expect((schedulingOptionsProcessor.concise(standard) as { providers: unknown[] }).providers[0]).toEqual({
      ID: 'PROV-1', Name: 'Dr. Example', departments: ['Example Clinic'], reasonsForVisit: [{ Id: 'RFV-FU', Title: 'Follow-up' }],
    })
  })
})

describe('fetchAppointmentSlotsRaw', () => {
  it('clears the decision tree, then pages GetSlots by echoing the cursor until it stops', async () => {
    const { req, calls } = routedRequest(bookingRoutes({
      '/Scheduling/GetSlots': (_form: URLSearchParams, n: number) =>
        n === 1 ? slotsPage([slot()], [68003, 68009]) : slotsPage([slot('2027-03-16T13:30:00Z')], [68010, 68016], true),
    }))
    const raw = await fetchAppointmentSlotsRaw(req, { providerId: 'PROV-1', startDate: new Date('2027-03-01T00:00:00Z') })

    const tree = calls.find((c) => c.path === '/DecisionTrees/DecisionTree/NextStep')!.form
    expect(tree.get('traversalInfo.TreeID')).toBe('TREE-1')
    expect(tree.get('traversalInfo.AdditionalContext.VisitTypeID')).toBe('VT-FU')

    const searches = calls.filter((c) => c.path === '/Scheduling/GetSlots').map((c) => c.form)
    expect(searches).toHaveLength(2)
    // Dots for nesting, brackets only for array indices; tree answer and id carried as Epic expects.
    expect(searches[0]!.get('appointmentBuilder.Appointments[0].ProviderDepartmentPairs[0].ProviderId')).toBe('PROV-1')
    expect(searches[0]!.get('appointmentBuilder.Appointments[0].LqfIds[0]')).toBe('TREE-1')
    expect(searches[0]!.get('appointmentBuilder.Appointments[0].PatientAnswerIds[0]')).toBe('ANSWER-1')
    expect(searches[0]!.get('workflow.Type')).toBe('1')
    expect(searches[0]!.get('startDte')).toBe('67995')
    expect(searches[0]!.has('continueInfo.SearchRangeEndDte')).toBe(false)
    expect(searches[1]!.get('continueInfo.SearchRangeEndDte')).toBe('68009')

    const standard = appointmentSlotsProcessor.standard(raw)
    expect(standard.provider).toEqual({ ID: 'PROV-1', Name: 'Dr. Example' })
    expect(standard.reasonForVisit).toEqual({ Id: 'RFV-FU', Title: 'Follow-up' })
    expect(standard.slots.map((s) => [s.DisplayDateTimeUtc, s.departmentName])).toEqual([
      [SLOT_ISO, 'Example Clinic'],
      ['2027-03-16T13:30:00Z', 'Example Clinic'],
    ])
  })

  it('stops at max_pages when the server never says it is done', async () => {
    const { req, calls } = routedRequest(bookingRoutes({
      '/Scheduling/GetSlots': (_f: URLSearchParams, n: number) => slotsPage([], [68003 + n * 7, 68009 + n * 7]),
    }))
    await fetchAppointmentSlotsRaw(req, { providerId: 'PROV-1', maxPages: 3 })
    expect(calls.filter((c) => c.path === '/Scheduling/GetSlots')).toHaveLength(3)
  })

  it('refuses rather than guess between providers or reasons', async () => {
    const twoProviders = workflowData({ Providers: [{ ID: 'PROV-1' }, { ID: 'PROV-OTHER' }] })
    const a = routedRequest(bookingRoutes({ '/Scheduling/GetSchedulingWorkflowData': twoProviders }))
    await expect(fetchAppointmentSlotsRaw(a.req, {})).rejects.toMatchObject({ code: 'MYCHART_NO_SCHEDULING_SELECTION' })

    const b = routedRequest(bookingRoutes())
    await expect(fetchAppointmentSlotsRaw(b.req, { providerId: 'PROV-1', reasonForVisitId: 'RFV-REQ' }))
      .rejects.toMatchObject({ code: 'MYCHART_NO_SCHEDULING_SELECTION' })
  })

  it('refuses to answer a screening question, and stops where MyChart stops scheduling', async () => {
    const asks = routedRequest(bookingRoutes({
      '/DecisionTrees/DecisionTree/NextStep': { NextInputNode: { Question: { Text: 'Is this an emergency?' } }, TraversalInfo: { IsTraversalComplete: false } },
    }))
    await expect(fetchAppointmentSlotsRaw(asks.req, { providerId: 'PROV-1' })).rejects.toMatchObject({ code: 'MYCHART_SCHEDULING_QUESTIONS_REQUIRED' })
    expect(asks.calls.some((c) => c.path === '/Scheduling/GetSlots')).toBe(false)

    const stops = routedRequest(bookingRoutes({
      '/Scheduling/EvaluateQuestionnaireAnswers': { StopScheduling: true, Instructions: '<p>Please call the clinic.</p>' },
    }))
    const error = await fetchAppointmentSlotsRaw(stops.req, { providerId: 'PROV-1' }).catch((e: unknown) => e)
    expect(error).toMatchObject({ code: 'MYCHART_SCHEDULING_REFUSED' })
    expect((error as Error).message).toContain('Please call the clinic.')
  })
})

describe('scheduleAppointment', () => {
  it('reserves, reviews, books and returns the visit Upcoming Visits lists', async () => {
    const { req, calls } = routedRequest(bookingRoutes())
    const { result } = await scheduleAppointment(req, BOOK)

    expect(calls.map((c) => c.path).filter((p) => p.startsWith('/Scheduling/') && p !== '/Scheduling/GetSchedulingWorkflowData')).toEqual([
      '/Scheduling/EvaluateQuestionnaireAnswers', '/Scheduling/GetSlots',
      '/Scheduling/ReserveAppointment', '/Scheduling/ReviewAppointment', '/Scheduling/ScheduleAppointment',
    ])
    const review = calls.find((c) => c.path === '/Scheduling/ReviewAppointment')!.form
    expect(review.get('appointmentBuilder.Appointments[0].Slot.ReservationKey')).toBe('RES-1')
    expect(review.get('appointmentBuilder.Appointments[0].ProviderDepartmentPairs[0].DepartmentId')).toBe('DEP-1')
    expect(review.get('appointmentBuilder.UseInsuranceForVisit')).toBe('1')
    const scheduled = calls.find((c) => c.path === '/Scheduling/ScheduleAppointment')!.form
    expect(scheduled.get('appointmentBuilder.SchedulingComments')).toBe('Follow-up as asked')

    expect(result).toMatchObject({
      rescheduled: false, csn: 'CSN-NEW', providerName: 'Dr. Example', departmentName: 'Example Clinic',
      DisplayDateTimeUtc: SLOT_ISO, TimeString: '9:30 AM',
      upcomingVisit: { Csn: 'CSN-NEW', VisitTypeName: 'Follow Up Appointment', CanReschedule: true },
    })
    expect(result).not.toHaveProperty('originalStillListed')
  })

  it('refuses a time that is not a slot\'s UTC start, before touching MyChart', async () => {
    const { req, calls } = routedRequest(bookingRoutes())
    await expect(scheduleAppointment(req, { ...BOOK, slotStartUtc: 'next Tuesday' })).rejects.toMatchObject({ code: 'MYCHART_NO_SCHEDULING_SELECTION' })
    expect(calls).toHaveLength(0)
  })

  it('says the slot is gone when a fresh search no longer offers it, and when MyChart will not hold it', async () => {
    const gone = routedRequest(bookingRoutes({ '/Scheduling/GetSlots': slotsPage([slot('2027-03-09T15:00:00Z')], [68003, 68009], true) }))
    await expect(scheduleAppointment(gone.req, BOOK)).rejects.toMatchObject({ code: 'MYCHART_SLOT_UNAVAILABLE' })
    expect(gone.calls.some((c) => c.path === '/Scheduling/ReserveAppointment')).toBe(false)

    const held = routedRequest(bookingRoutes({ '/Scheduling/ReserveAppointment': { IsSuccess: false, Error: OOPS, Reservations: [] } }))
    await expect(scheduleAppointment(held.req, BOOK)).rejects.toMatchObject({ code: 'MYCHART_SLOT_UNAVAILABLE' })
  })

  it('stops before booking when MyChart requires comments that were not given', async () => {
    const { req, calls } = routedRequest(bookingRoutes())
    const error = await scheduleAppointment(req, { ...BOOK, comments: '  ' }).catch((e: unknown) => e)
    expect(error).toMatchObject({ code: 'MYCHART_SCHEDULING_DETAILS_REQUIRED' })
    expect((error as Error).message).toContain('2:23 PM')
    expect(calls.some((c) => c.path === '/Scheduling/ScheduleAppointment')).toBe(false)
  })

  it('treats Success false as a refusal, quoting MyChart', async () => {
    const { req } = routedRequest(bookingRoutes({
      '/Scheduling/ScheduleAppointment': { Success: false, Error: { PatientFriendlyErrorMessage: ['That time was just taken.'] } },
    }))
    const error = await scheduleAppointment(req, BOOK).catch((e: unknown) => e)
    expect(error).toMatchObject({ code: 'MYCHART_SCHEDULING_REFUSED' })
    expect((error as Error).message).toContain('That time was just taken.')
  })

  it('does not report a booking Upcoming Visits does not list', async () => {
    const { req } = routedRequest(bookingRoutes({ '/Visits/VisitsList/LoadUpcoming': { LaterVisitsList: [], NextNDaysVisits: [], InProgressVisits: [] } }))
    await expect(scheduleAppointment(req, BOOK)).rejects.toMatchObject({ code: 'MYCHART_WRITE_NOT_CONFIRMED' })
  })

  describe('rescheduling', () => {
    const rescheduleData = workflowData({
      WorkflowSettings: { WorkflowType: 6, ShowInsuranceVerificationStep: false, RequireRescheduleReason: false },
      ReasonsForVisit: [{ Id: 'VT-FU', Title: null, CategoryValue: '', CanDirectSchedule: true, DefaultVisitTypeId: 'VT-FU', DirectProviderDepartmentPairIDs: ['PROV-1^DEP-1'] }],
      VisitTypes: [{ ID: 'VT-FU', DisplayName: 'Follow Up Appointment', DefaultTelehealthMode: 1, DecisionTreeId: '' }],
      OriginalAppointmentInfo: { Dat: 'DAT-ORIGINAL', SingleReasonForVisitId: '' },
    })

    it('opens the reschedule workflow and carries the original\'s DAT on every call', async () => {
      const { req, calls } = routedRequest(bookingRoutes({ '/Scheduling/GetSchedulingWorkflowData': rescheduleData }))
      const { result } = await scheduleAppointment(req, { rescheduleCsn: 'CSN-OLD', slotStartUtc: SLOT_ISO, comments: 'Moving it' })

      expect(calls[0]).toMatchObject({ method: 'GET', path: '/Scheduling' })
      const opened = calls.find((c) => c.path === '/Scheduling/GetSchedulingWorkflowData')!.form
      expect(opened.get('schedulingParameters.workflow')).toBe('reschedule')
      expect(opened.get('schedulingParameters.csn')).toBe('CSN-OLD')
      expect(calls.some((c) => c.path === '/DecisionTrees/DecisionTree/NextStep')).toBe(false)
      for (const path of ['/Scheduling/GetSlots', '/Scheduling/ReserveAppointment', '/Scheduling/ScheduleAppointment']) {
        const form = calls.find((c) => c.path === path)!.form
        expect([form.get('workflow.Type'), form.get('workflow.RescheduleDat'), form.get('appointmentBuilder.Appointments[0].RescheduleDat')])
          .toEqual(['6', 'DAT-ORIGINAL', 'DAT-ORIGINAL'])
        expect(form.get('workflow.SchedulingControllerParams.csn')).toBe('CSN-OLD')
      }
      // No insurance step on a reschedule.
      expect(calls.find((c) => c.path === '/Scheduling/ReviewAppointment')!.form.get('appointmentBuilder.UseInsuranceForVisit')).toBe('')
      expect(result).toMatchObject({ rescheduled: true, csn: 'CSN-NEW', originalStillListed: false })
    })

    it('says so when MyChart will not reschedule that appointment online', async () => {
      const { req, calls } = routedRequest(bookingRoutes({ '/Scheduling/GetSchedulingWorkflowData': workflowData() }))
      await expect(scheduleAppointment(req, { rescheduleCsn: 'CSN-OLD', slotStartUtc: SLOT_ISO, comments: 'x' }))
        .rejects.toMatchObject({ code: 'MYCHART_NO_SCHEDULING_SELECTION' })
      expect(calls.some((c) => c.path === '/Scheduling/GetSlots')).toBe(false)
    })

    it('flags an original still listed at its old time', async () => {
      const { req } = routedRequest(bookingRoutes({
        '/Scheduling/GetSchedulingWorkflowData': rescheduleData,
        '/Visits/VisitsList/LoadUpcoming': {
          LaterVisitsList: [
            { Csn: 'CSN-OLD', Instant: '/Date(1800000000000)/', PrimaryProviderName: 'Dr. Example' },
            { Csn: 'CSN-NEW', Instant: `/Date(${SLOT_MS})/`, PrimaryProviderName: 'Dr. Example' },
          ],
          NextNDaysVisits: [], InProgressVisits: [],
        },
      }))
      const { result } = await scheduleAppointment(req, { rescheduleCsn: 'CSN-OLD', slotStartUtc: SLOT_ISO, comments: 'x' })
      expect(result.originalStillListed).toBe(true)
    })

    it('asks for a reschedule reason where the instance requires one', async () => {
      const { req, calls } = routedRequest(bookingRoutes({
        '/Scheduling/GetSchedulingWorkflowData': workflowData({
          ...rescheduleData,
          WorkflowSettings: { RequireRescheduleReason: true, RescheduleReasons: [{ Value: '3', Title: 'Schedule conflict' }] },
        }),
      }))
      const error = await scheduleAppointment(req, { rescheduleCsn: 'CSN-OLD', slotStartUtc: SLOT_ISO, comments: 'x' }).catch((e: unknown) => e)
      expect(error).toMatchObject({ code: 'MYCHART_SCHEDULING_DETAILS_REQUIRED' })
      expect((error as Error).message).toContain('3 (Schedule conflict)')
      expect(calls.some((c) => c.path === '/Scheduling/ScheduleAppointment')).toBe(false)
    })
  })
})
