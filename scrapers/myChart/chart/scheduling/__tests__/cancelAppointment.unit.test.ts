// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect } from 'bun:test'
import { MyChartRequest } from '../../../core/myChartRequest'
import { cancelAppointment, cancelDatList, cancelPageData } from '../cancelAppointment'
import type { CancelAppointmentPage } from '../mychart.types'

const TOKEN_INPUT = '<input name="__RequestVerificationToken" value="csrf_token" />'

const APPOINTMENT = {
  Csn: 'CSN-1', Dat: 'DAT-1', Date: 'Tuesday March 9, 2027', Time: '9:30 AM', VisitTypeName: 'Follow Up Appointment',
  PrimaryProviderName: 'Dr. Example', CanDirectlyCancel: true, CanRequestCancel: false, HasComponentVisits: false, ComponentVisits: null,
}

function pageData(overrides: Partial<CancelAppointmentPage> = {}): CancelAppointmentPage {
  return {
    AppointmentsToBeCanceled: [APPOINTMENT], LinkedAppointments: null, CancelReasons: [], CancelReasonRequired: false,
    AllowComments: true, IsAlreadyCanceled: false, EdDat: '', Error: null, DepartmentPhone: '‪555-0100‬',
    ...overrides,
  }
}

/** The page as MyChart serves it: the data JSON-encoded twice, inside the controller's constructor call. */
function cancelPage(data: CancelAppointmentPage): string {
  return `<html>${TOKEN_INPUT}<script>
        $$WP.Utilities.UI.OnUIFrameworkLoaded(function ()
        {
            $$WP.Debug.Workflow.addMonitor("CancelApointment", new $$WP.Visits.CancelAppointmentDirectController(
                $afe.select("#cancelapt-workflow"),
                JSON.parse(${JSON.stringify(JSON.stringify(data))})
            ));
        });
    </script></html>`
}

const UPCOMING_EMPTY = { LaterVisitsList: [], NextNDaysVisits: [], InProgressVisits: [] }

type Call = { method: string; path: string; body: string; headers: Headers }

function portal(routes: { page: string; cancel?: unknown; upcoming?: unknown }) {
  const req = new MyChartRequest('mychart.example.com')
  req.firstPathPart = 'MyChart'
  const calls: Call[] = []
  req.transport = async (url: string, init?: RequestInit) => {
    const path = new URL(url).pathname.replace(/^\/MyChart/, '')
    calls.push({ method: init?.method ?? 'GET', path, body: typeof init?.body === 'string' ? init.body : '', headers: new Headers(init?.headers) })
    if (path === '/Visits/Cancel') return new Response(routes.page, { headers: { 'content-type': 'text/html' } })
    if (path === '/Visits/VisitsList') return new Response(TOKEN_INPUT, { headers: { 'content-type': 'text/html' } })
    const body = path === '/Visits/Cancel/CancelAppointmentDirect' ? routes.cancel
      : path === '/Visits/VisitsList/LoadUpcoming' ? (routes.upcoming ?? UPCOMING_EMPTY)
      : undefined
    if (body === undefined) throw new Error(`unexpected request ${path}`)
    return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } })
  }
  return { req, calls }
}

describe('cancelPageData', () => {
  it('reads the data the page hands its controller', () => {
    expect(cancelPageData(cancelPage(pageData()))?.AppointmentsToBeCanceled?.[0]?.Dat).toBe('DAT-1')
  })

  it('is null on a page with no direct-cancel controller', () => {
    expect(cancelPageData(`<html>${TOKEN_INPUT}</html>`)).toBeNull()
  })
})

describe('cancelDatList', () => {
  it('joins every required appointment, expanding component visits, with ^', () => {
    const page = pageData({
      AppointmentsToBeCanceled: [
        APPOINTMENT,
        { ...APPOINTMENT, Dat: 'DAT-PARENT', HasComponentVisits: true, ComponentVisits: [{ Dat: 'DAT-2A' }, { Dat: 'DAT-2B' }] },
      ],
    })
    expect(cancelDatList(page)).toBe('DAT-1^DAT-2A^DAT-2B')
  })

  it('sends the emergency-visit Dat instead, as the page does', () => {
    expect(cancelDatList(pageData({ EdDat: 'ED-DAT' }))).toBe('ED-DAT')
  })
})

describe('cancelAppointment', () => {
  it('posts the page\'s Dat with its token, then confirms the appointment is gone from Upcoming Visits', async () => {
    const { req, calls } = portal({ page: cancelPage(pageData()), cancel: { Success: true, DepartmentPhone: '555-0100' } })
    const { result, raw } = await cancelAppointment(req, { csn: 'CSN-1', comments: '  Feeling better  ' })

    const post = calls.find((c) => c.path === '/Visits/Cancel/CancelAppointmentDirect')!
    expect(post.method).toBe('POST')
    expect(post.headers.get('__RequestVerificationToken')).toBe('csrf_token')
    expect(post.headers.get('Content-Type')).toBe('application/json')
    expect(JSON.parse(post.body)).toEqual({ datList: 'DAT-1', comments: 'Feeling better' })
    expect(result).toEqual({
      csn: 'CSN-1',
      cancelled: [{ Csn: 'CSN-1', Date: 'Tuesday March 9, 2027', Time: '9:30 AM', VisitTypeName: 'Follow Up Appointment', PrimaryProviderName: 'Dr. Example' }],
      linkedAppointments: [],
    })
    expect(raw.requests.map((r) => r.path.split('?')[0])).toEqual(['/Visits/Cancel', '/Visits/Cancel/CancelAppointmentDirect'])
  })

  it('leaves linked appointments booked and reports them', async () => {
    const linked = { ...APPOINTMENT, Csn: 'CSN-LINKED', Dat: 'DAT-LINKED' }
    const { req, calls } = portal({ page: cancelPage(pageData({ LinkedAppointments: [linked] })), cancel: { Success: true } })
    const { result } = await cancelAppointment(req, { csn: 'CSN-1' })
    expect(JSON.parse(calls.find((c) => c.path.endsWith('CancelAppointmentDirect'))!.body).datList).toBe('DAT-1')
    expect(result.linkedAppointments.map((a) => a.Csn)).toEqual(['CSN-LINKED'])
  })

  it('refuses, posting nothing, when MyChart does not offer a direct cancel', async () => {
    const { req, calls } = portal({ page: cancelPage(pageData({ AppointmentsToBeCanceled: [{ ...APPOINTMENT, CanDirectlyCancel: false }] })) })
    await expect(cancelAppointment(req, { csn: 'CSN-1' })).rejects.toMatchObject({ code: 'MYCHART_NO_SCHEDULING_SELECTION', message: expect.stringContaining('555-0100') })
    expect(calls.some((c) => c.method === 'POST')).toBe(false)
  })

  it('refuses when the page has no cancel data at all', async () => {
    const { req } = portal({ page: `<html>${TOKEN_INPUT}</html>` })
    await expect(cancelAppointment(req, { csn: 'CSN-1' })).rejects.toMatchObject({ code: 'MYCHART_NO_SCHEDULING_SELECTION' })
  })

  it('says so when the appointment is already cancelled', async () => {
    const { req } = portal({ page: cancelPage(pageData({ IsAlreadyCanceled: true })) })
    await expect(cancelAppointment(req, { csn: 'CSN-1' })).rejects.toMatchObject({ code: 'MYCHART_NO_SCHEDULING_SELECTION', message: expect.stringContaining('already cancelled') })
  })

  it('asks for a reason where one is required, listing them, and rejects one it does not list', async () => {
    const page = cancelPage(pageData({ CancelReasonRequired: true, CancelReasons: [{ Value: '3', TitleUtf8: 'Feeling better' }] }))
    await expect(cancelAppointment(portal({ page }).req, { csn: 'CSN-1' })).rejects.toMatchObject({ code: 'MYCHART_SCHEDULING_DETAILS_REQUIRED', message: expect.stringContaining('3 (Feeling better)') })
    await expect(cancelAppointment(portal({ page }).req, { csn: 'CSN-1', reason: '9' })).rejects.toMatchObject({ code: 'MYCHART_SCHEDULING_DETAILS_REQUIRED' })

    const { req, calls } = portal({ page, cancel: { Success: true } })
    await cancelAppointment(req, { csn: 'CSN-1', reason: '3' })
    expect(JSON.parse(calls.find((c) => c.path.endsWith('CancelAppointmentDirect'))!.body)).toEqual({ datList: 'DAT-1', reason: '3', comments: '' })
  })

  it('rejects comments MyChart would not take', async () => {
    await expect(cancelAppointment(portal({ page: cancelPage(pageData({ AllowComments: false })) }).req, { csn: 'CSN-1', comments: 'hi' }))
      .rejects.toMatchObject({ code: 'MYCHART_SCHEDULING_DETAILS_REQUIRED' })
    await expect(cancelAppointment(portal({ page: cancelPage(pageData()) }).req, { csn: 'CSN-1', comments: 'x'.repeat(255) }))
      .rejects.toMatchObject({ code: 'MYCHART_SCHEDULING_DETAILS_REQUIRED' })
  })

  it('throws on Success: false, never reading it as cancelled', async () => {
    const { req } = portal({ page: cancelPage(pageData()), cancel: { Success: false, DepartmentPhone: '555-0199' } })
    await expect(cancelAppointment(req, { csn: 'CSN-1' })).rejects.toMatchObject({ code: 'MYCHART_SCHEDULING_REFUSED', message: expect.stringContaining('555-0199') })
  })

  it('throws when Upcoming Visits still lists the appointment after a success', async () => {
    const { req } = portal({
      page: cancelPage(pageData()),
      cancel: { Success: true },
      upcoming: { ...UPCOMING_EMPTY, LaterVisitsList: [{ Csn: 'CSN-1', IsCanceled: false }] },
    })
    await expect(cancelAppointment(req, { csn: 'CSN-1' })).rejects.toMatchObject({ code: 'MYCHART_WRITE_NOT_CONFIRMED' })
  })
})
