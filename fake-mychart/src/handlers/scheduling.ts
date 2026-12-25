// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Signed-in self-scheduling, standing in for `scrapers/myChart/chart/scheduling`.
 *
 * The calls MyChart's "Schedule an Appointment" page makes, as captured on one
 * instance (December 2026): the workflow data, the visit type's decision tree
 * and questionnaire verdict, a paged slot search, then reserve, review and
 * schedule. A reschedule is the same calls opened with `workflow=reschedule`
 * and a CSN, posting workflow type 6 and the original's DAT.
 *
 * Cancelling is the legacy cancel page, `GET /Visits/Cancel?csn=`, carrying
 * the visit inline, then `POST /Visits/Cancel/CancelAppointmentDirect` with its
 * `Dat` — captured on the same instance.
 *
 * What a booking or cancellation changes lives in `state.schedulingByRecord`,
 * which `LoadUpcoming` lays over the record's seeded visits — so the scraper's
 * read-back of Upcoming Visits sees exactly what was booked or cancelled.
 *
 * Refusals the capture never showed (a taken slot, an unknown hold, a CSN
 * that cannot be moved) are modelled as the nearest behaviour that was seen,
 * and each says so where it happens.
 */

import type { NextRequest } from 'next/server';
import { conformToShape } from '@/lib/shape';
import * as shapes from '@/data/realShapes';
import { CLINIC_TIME_ZONE, scheduledVisitRow, visitTiming } from '@/data/homer';
import type { PatientDataset } from '@/lib/dataset';
import { cancelAppointmentPage, genericTokenPage } from '@/lib/html';
import { state, type SchedulingChanges } from '@/lib/state';
import { EPIC_EPOCH_UTC, fromEpicDte, toEpicDte } from '@shared/epicDate';
import { aspNetFailure, html, json } from './respond';
import { activeRecordId } from './records';
import type { ExactRoutes } from './types';

const WORKFLOW_RESCHEDULE = '6';
const SLOT_MINUTES = 15;
const ARRIVE_EARLY_MINUTES = 15;
/** The clinic's sessions: Tuesdays and Thursdays at these local times. */
const SLOT_WEEKDAYS = new Set([2, 4]);
const SLOT_TIMES: ReadonlyArray<readonly [hour: number, minute: number]> = [[8, 45], [9, 0], [9, 15], [9, 45], [14, 0], [14, 30]];
/** Booked solid this far out, so a search from today pages forward to its first opening, as live ones did. */
const BOOKED_OUT_DAYS = 21;
const SEARCH_WINDOW_DAYS = 7;
/** As captured: the zone's standard offset, in summer too. */
const TIME_ZONE_OFFSET_MINUTES = 300;
const HOLD_MINUTES = 10;
const TREE_ANSWER_ID = 'TREE-ANSWER-ROUTINE';

type Json = Record<string, unknown>;
type WorkflowData = PatientDataset['schedulingWorkflowData'];
type VisitType = WorkflowData['VisitTypes'][number];
type Pair = { ProviderId: string; DepartmentId: string };

/**
 * The error block every reserve, review and schedule answer carries — on
 * success too. The capture's successful calls all had this generic message
 * filled in, so a client that reads it as a failure refuses good bookings.
 */
const ALWAYS_PRESENT_ERROR = {
  ErrorCode: '',
  ErrorMessage: [],
  PatientFriendlyErrorMessage: ['We weren\'t able to schedule that right now. Try picking a different time or try again later.'],
  PatientFriendlyErrorMessageTitle: 'Oops!',
  PatientFriendlyErrorMessageButtonText: 'Pick a new time',
  IsPatientFriendlyErrorMessageRecoverable: true,
  IsPatientFriendlyErrorMessageIconHidden: false,
  BackUrl: null,
  IsPrelogin: false,
};

/** `outer.inner` as `$$WPUtil.postify` writes it, or `outer[inner]` as the page sends this one call. */
function postifyField(form: URLSearchParams, ...path: string[]): string | null {
  return form.get(path.join('.')) ?? form.get(`${path[0]}${path.slice(1).map((p) => `[${p}]`).join('')}`);
}

function changesFor(request: NextRequest): SchedulingChanges {
  const recordId = activeRecordId(request);
  return (state.schedulingByRecord[recordId] ??= { booked: [], movedAwayCsns: [], cancelledCsns: [], cancelPageCsn: null, holds: {} });
}

/** Upcoming visits with what `Scheduling/*` booked and moved laid over the seeded ones. */
export function upcomingVisitsWithBookings(request: NextRequest, ds: PatientDataset): PatientDataset['upcomingVisits'] {
  const changes = state.schedulingByRecord[activeRecordId(request)];
  if (!changes) return ds.upcomingVisits;
  const gone = new Set([...changes.movedAwayCsns, ...changes.cancelledCsns]);
  const kept = <T extends Json>(rows: readonly T[]) => rows.filter((v) => !gone.has(String(v.Csn)));
  const later = [...kept(ds.upcomingVisits.LaterVisitsList), ...kept(changes.booked)].sort(
    (a, b) => (instantMs(a.Instant) ?? 0) - (instantMs(b.Instant) ?? 0),
  ) as PatientDataset['upcomingVisits']['LaterVisitsList'];
  const inProgress = kept(ds.upcomingVisits.InProgressVisits);
  const nextNDays = kept(ds.upcomingVisits.NextNDaysVisits);
  return {
    ...ds.upcomingVisits,
    InProgressVisits: inProgress,
    NextNDaysVisits: nextNDays,
    LaterVisitsList: later,
    HighlightDays: [...new Set([...inProgress, ...nextNDays, ...later].map((v) => v.HighlightDate))],
  };
}

function upcomingRows(request: NextRequest, ds: PatientDataset): Json[] {
  const visits = upcomingVisitsWithBookings(request, ds);
  return [...visits.InProgressVisits, ...visits.NextNDaysVisits, ...visits.LaterVisitsList];
}

function instantMs(value: unknown): number | null {
  const m = typeof value === 'string' ? /\/Date\((-?\d+)\)\//.exec(value) : null;
  return m ? Number(m[1]) : null;
}

// ── Workflow data ────────────────────────────────────────────────────────────

/**
 * The reschedule workflow for one upcoming visit, as captured: the original's
 * provider and department only, one reason for visit whose `Id` is the visit
 * type's own and which has no title, the visit type with no decision tree,
 * and `OriginalAppointmentInfo.Dat` set. Null for a visit it does not open for.
 */
function rescheduleWorkflowData(ds: PatientDataset, visit: Json): WorkflowData | null {
  const data = ds.schedulingWorkflowData;
  const providerId = (visit.PrimaryProvider as Json | undefined)?.EncryptedId;
  const departmentId = (visit.PrimaryDepartment as Json | undefined)?.Id;
  const visitType = data.VisitTypes.find((v) => v.DisplayName === visit.VisitTypeName);
  const provider = data.Providers.find((p) => p.ID === providerId);
  const department = data.Departments.find((d) => d.ID === departmentId);
  if (visit.CanReschedule !== true || !visitType || !provider || !department) return null;
  const pair = { ProviderId: provider.ID, DepartmentId: department.ID, IsTeamMember: false };
  const rescheduleType = { ...visitType, DecisionTreeId: '' };
  return {
    ...data,
    WorkflowSettings: {
      ...data.WorkflowSettings,
      WorkflowType: Number(WORKFLOW_RESCHEDULE),
      Csn: String(visit.Csn),
      ShowInsuranceVerificationStep: false,
    } as unknown as WorkflowData['WorkflowSettings'],
    Providers: [provider],
    Departments: [department],
    ProviderDepartmentPairs: [pair],
    ReasonsForVisit: [{
      ...data.ReasonsForVisit[0]!,
      Id: visitType.ID,
      CategoryValue: '',
      Title: null as unknown as string,
      DisplayName: visitType.DisplayName,
      DefaultVisitTypeId: visitType.ID,
      DirectProviderDepartmentPairIDs: [`${pair.ProviderId}^${pair.DepartmentId}`],
    }],
    VisitTypes: [rescheduleType],
    OriginalAppointmentInfo: {
      ...data.OriginalAppointmentInfo,
      BundleId: '',
      Dat: String(visit.Dat),
      SingleReasonForVisitId: '',
      OriginalAppointments: [{ VisitTypes: [rescheduleType], Providers: [provider], Departments: [department] }],
    } as unknown as WorkflowData['OriginalAppointmentInfo'],
  };
}

/** The workflow a later call belongs to, from the `workflow` block it posts. */
function postedWorkflow(request: NextRequest, ds: PatientDataset, form: URLSearchParams): { data: WorkflowData; original: Json | null } | null {
  if (form.get('workflow.Type') !== WORKFLOW_RESCHEDULE) return { data: ds.schedulingWorkflowData, original: null };
  const csn = form.get('workflow.SchedulingControllerParams.csn');
  const original = upcomingRows(request, ds).find((v) => v.Csn === csn);
  const data = original ? rescheduleWorkflowData(ds, original) : null;
  // The original's DAT rides on the workflow and on the appointment; both must match it.
  const dat = String(original?.Dat ?? '');
  if (!data || form.get('workflow.RescheduleDat') !== dat || form.get('appointmentBuilder.Appointments[0].RescheduleDat') !== dat) {
    return null;
  }
  return { data, original: original ?? null };
}

// ── Slots ────────────────────────────────────────────────────────────────────

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function todayDte(): number {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: CLINIC_TIME_ZONE, year: 'numeric', month: 'numeric', day: 'numeric' })
    .formatToParts(new Date());
  const at = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  return toEpicDte(new Date(Date.UTC(at('year'), at('month') - 1, at('day'))));
}

function zoneAbbreviation(ms: number): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: CLINIC_TIME_ZONE, timeZoneName: 'short' })
    .formatToParts(new Date(ms))
    .find((p) => p.type === 'timeZoneName')!.value;
}

/** "9:30 AM" on the clinic's clock. ICU puts a narrow no-break space before AM; MyChart sends a plain one. */
function clockString(ms: number): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: CLINIC_TIME_ZONE, hour: 'numeric', minute: '2-digit' })
    .format(new Date(ms))
    .replace(/\s/g, ' ');
}

/** Seconds past UTC midnight. */
function utcSeconds(ms: number): number {
  const d = new Date(ms);
  return d.getUTCHours() * 3600 + d.getUTCMinutes() * 60;
}

function primaryDate(dte: number, hour: number, minute: number): string {
  const day = fromEpicDte(dte);
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${pad(day.getUTCMonth() + 1)}/${pad(day.getUTCDate())}/${day.getUTCFullYear()} ${pad(hour12)}:${pad(minute)}:00 ${hour < 12 ? 'AM' : 'PM'}`;
}

/** One opening, in every field the capture's slots carry. */
function slot(pair: Pair, visitType: VisitType, dte: number, hour: number, minute: number, today: number): Json {
  const timing = visitTiming(primaryDate(dte, hour, minute));
  const ms = instantMs(timing.Instant)!;
  const start = (hour * 60 + minute) * 60;
  const arriveEarly = ARRIVE_EARLY_MINUTES * 60;
  const utc = new Date(ms);
  return {
    ProviderId: pair.ProviderId,
    SlotProviderIds: [],
    DepartmentId: pair.DepartmentId,
    VisitTypeId: visitType.ID,
    Dte: dte,
    EncryptedDte: `DTE-${dte}`,
    DisplayDateTimeUtc: utc.toISOString().replace('.000Z', 'Z'),
    DisplayInstantUtc: Math.round((ms - EPIC_EPOCH_UTC) / 1000),
    DisplayDte: dte,
    DteUtc: toEpicDte(utc),
    ArrivalDteUtc: toEpicDte(new Date(ms - arriveEarly * 1000)),
    InternalStartTime: start,
    StartTime: start,
    StartTimeUtc: utcSeconds(ms),
    ArrivalTime: start - arriveEarly,
    ArrivalTimeUtc: utcSeconds(ms - arriveEarly * 1000),
    DateTime: timing.Instant,
    TimeZoneMarker: zoneAbbreviation(ms),
    PrimaryProvLengthInMin: SLOT_MINUTES,
    ClientDatabaseMinuteOffset: 0,
    IsApptSrchHeld: true,
    VisitIndex: 1,
    DateString: timing.Date,
    TimeString: timing.Time,
    ReservationExpirationTimeString: null,
    ReservationKey: null,
    Hour: hour,
    Minute: minute,
    DaysAhead: dte - today,
    YearUtc: utc.getUTCFullYear(),
    MonthUtc: utc.getUTCMonth() + 1,
    DayUtc: utc.getUTCDate(),
    HourUtc: utc.getUTCHours(),
    MinuteUtc: utc.getUTCMinutes(),
    TimeZoneOffsetInMinutes: TIME_ZONE_OFFSET_MINUTES,
    TelehealthMode: visitType.DefaultTelehealthMode,
    LengthInMinutes: SLOT_MINUTES,
    EffectiveApptTime: start,
  };
}

/** The open slots on one day for these pairs: the clinic's sessions, less anything on the record's calendar. */
function openSlotsOn(request: NextRequest, ds: PatientDataset, pairs: Pair[], visitType: VisitType, dte: number, today: number): Json[] {
  if (dte < today + BOOKED_OUT_DAYS || !SLOT_WEEKDAYS.has(fromEpicDte(dte).getUTCDay())) return [];
  const taken = new Set(upcomingRows(request, ds).map((v) => `${(v.PrimaryProvider as Json | undefined)?.EncryptedId}|${instantMs(v.Instant)}`));
  return pairs.flatMap((pair) =>
    SLOT_TIMES.map(([h, m]) => slot(pair, visitType, dte, h, m, today))
      .filter((s) => !taken.has(`${pair.ProviderId}|${instantMs(s.DateTime)}`)),
  );
}

function postedPairs(form: URLSearchParams): Pair[] {
  const pairs: Pair[] = [];
  for (let i = 0; ; i++) {
    const ProviderId = form.get(`appointmentBuilder.Appointments[0].ProviderDepartmentPairs[${i}].ProviderId`);
    const DepartmentId = form.get(`appointmentBuilder.Appointments[0].ProviderDepartmentPairs[${i}].DepartmentId`);
    if (!ProviderId || !DepartmentId) return pairs;
    pairs.push({ ProviderId, DepartmentId });
  }
}

/** The slot an appointment builder names, if it is still open. */
function postedSlot(request: NextRequest, ds: PatientDataset, form: URLSearchParams, data: WorkflowData) {
  const field = (name: string) => form.get(`appointmentBuilder.Appointments[0].Slot.${name}`);
  const visitType = data.VisitTypes.find((v) => v.ID === field('VisitTypeId'));
  const ms = instantMs(field('DateTime'));
  const pair = { ProviderId: field('ProviderId') ?? '', DepartmentId: field('DepartmentId') ?? '' };
  if (!visitType || ms === null || !pair.ProviderId || !pair.DepartmentId) return null;
  const dte = Number(field('Dte'));
  const open = openSlotsOn(request, ds, [pair], visitType, dte, todayDte()).some((s) => instantMs(s.DateTime) === ms);
  return { visitType, pair, ms, open };
}

// ── Reserve / review / schedule ──────────────────────────────────────────────

function reviewBody(visitType: VisitType, holdMs: number, csn: string): Json {
  return conformToShape(shapes.scheduleAppointmentResult, {
    Success: true,
    Warnings: [],
    Error: ALWAYS_PRESENT_ERROR,
    Appointments: [{
      CSN: csn,
      DisplayName: visitType.DisplayName,
      AppointmentLength: SLOT_MINUTES,
      ArrivalTimeString: clockString(holdMs - ARRIVE_EARLY_MINUTES * 60_000),
      CanShowAppointmentTime: true,
      TelehealthMode: visitType.DefaultTelehealthMode,
      DepartmentInstructions: [],
    }],
    CommentsSettings: { AreCommentsAllowed: true, AreCommentsRequired: true, MaxCommentsLength: 500 },
    VTMWarnings: [],
    ChiefComplaints: [],
  }) as Json;
}

/** The hold a review or schedule call names, if it is this record's and still for that slot. */
function postedHold(request: NextRequest, form: URLSearchParams) {
  const key = form.get('appointmentBuilder.Appointments[0].Slot.ReservationKey') ?? '';
  const hold = changesFor(request).holds[key];
  const ms = instantMs(form.get('appointmentBuilder.Appointments[0].Slot.DateTime'));
  return hold && hold.instantMs === ms ? { key, hold } : null;
}

/** What a refused hold or booking answers. Never captured; the shape of a success with the flag down. */
function refused(flag: 'IsSuccess' | 'Success') {
  return flag === 'IsSuccess'
    ? json(conformToShape(shapes.reserveAppointment, { IsSuccess: false, Error: ALWAYS_PRESENT_ERROR, Reservations: [] }))
    : json(conformToShape(shapes.scheduleAppointmentResult, { Success: false, Warnings: [], Error: ALWAYS_PRESENT_ERROR, Appointments: [] }));
}

// ── Cancelling ───────────────────────────────────────────────────────────────

/** "‪555-0100‬": the captured page wraps the department phone in LTR embedding marks. */
function embeddedPhone(visit: Json): string | null {
  const phone = (visit.PrimaryDepartment as Json | undefined)?.PhoneNumber;
  return typeof phone === 'string' && phone ? `\u202a${phone}\u202c` : null;
}

/** The visit-details view model the cancel page lists: the visit's own fields that model shares, plus its encrypted twins. */
function cancelPageAppointment(visit: Json): Json {
  const appointmentShape = shapes.cancelAppointmentPage.AppointmentsToBeCanceled[0] as Json;
  const shared = Object.fromEntries(Object.entries(visit).filter(([k]) => k in appointmentShape));
  return { ...shared, EncryptedCsn: visit.Csn, EncryptedDat: visit.Dat, Id: visit.Csn };
}

export const schedulingGet: ExactRoutes = {
  // The "Schedule an Appointment" activity; the scraper reads its antiforgery token.
  'scheduling': () => html(genericTokenPage('Schedule an Appointment')),

  /**
   * The cancel page for one upcoming visit, as captured: no reasons, comments
   * allowed, no linked appointments. A CSN that is not upcoming was not
   * captured; the release's error surface stands in.
   */
  'visits/cancel': ({ request, path, ds }) => {
    const csn = request.nextUrl.searchParams.get('csn');
    const visit = upcomingRows(request, ds).find((v) => v.Csn === csn);
    if (!visit) return aspNetFailure(request, 'fivehundred', path);
    changesFor(request).cancelPageCsn = String(visit.Csn);
    return html(cancelAppointmentPage(conformToShape(shapes.cancelAppointmentPage, {
      Dat: null,
      Appointment: null,
      AppointmentsToBeCanceled: [cancelPageAppointment(visit)],
      LinkedAppointments: null,
      CancelReasons: [],
      CancelReasonRequired: false,
      AllowComments: true,
      IsAlreadyCanceled: false,
      Copay: null,
      EdDat: '',
      Error: null,
      AllowCancelSequentialAppointments: true,
      IsDirectLink: false,
      DepartmentPhone: embeddedPhone(visit),
    })));
  },
};

export const schedulingPost: ExactRoutes = {
  'scheduling/getschedulingworkflowdata': async ({ request, path, ds }) => {
    const form = new URLSearchParams(await request.text());
    const workflow = postifyField(form, 'schedulingParameters', 'workflow');
    if (workflow === null) return json(conformToShape(shapes.schedulingWorkflowData, ds.schedulingWorkflowData));
    const csn = postifyField(form, 'schedulingParameters', 'csn');
    const visit = workflow === 'reschedule' ? upcomingRows(request, ds).find((v) => v.Csn === csn) : undefined;
    const data = visit ? rescheduleWorkflowData(ds, visit) : null;
    // A CSN the reschedule workflow does not open for was not captured; the release's error surface stands in.
    if (!data) return aspNetFailure(request, 'fivehundred', path);
    return json(conformToShape(shapes.schedulingWorkflowData, data));
  },

  /**
   * The visit type's decision tree. On the instance captured it completes on
   * the first step without asking anything — it only routes — and answers the
   * id `GetSlots` then wants as `PatientAnswerIds`.
   */
  'decisiontrees/decisiontree/nextstep': async ({ request, path, ds }) => {
    const form = new URLSearchParams(await request.text());
    const treeId = form.get('traversalInfo.TreeID') ?? '';
    const visitTypeId = form.get('traversalInfo.AdditionalContext.VisitTypeID');
    const visitType = ds.schedulingWorkflowData.VisitTypes.find((v) => v.DecisionTreeId !== '' && v.DecisionTreeId === treeId);
    if (!visitType || visitTypeId === null) return aspNetFailure(request, 'fivehundred', path);
    return json(conformToShape(shapes.decisionTreeNextStep, {
      NextInputNode: { CSN: '', ID: '', Type: 0, IsFirst: true, DeclutterNavigationButtons: true },
      TraversalInfo: {
        TreeID: treeId,
        TreeAnswerID: TREE_ANSWER_ID,
        SourceWorkflow: Number(form.get('traversalInfo.SourceWorkflow') ?? 0),
        RestartTree: true,
        IsTraversalComplete: true,
        AdditionalContext: {
          VisitTypeID: visitTypeId,
          SchedulingWorkflowType: Number(form.get('traversalInfo.AdditionalContext.SchedulingWorkflowType') ?? 0),
        },
        UseReactQuestionnairesAndQuestions: true,
      },
    }));
  },

  'scheduling/evaluatequestionnaireanswers': async ({ request, path }) => {
    const form = new URLSearchParams(await request.text());
    let overrides: { LqfIds?: string[]; HqaIds?: string[] };
    try {
      overrides = JSON.parse(form.get('schedulingOverridesString') ?? '');
    } catch {
      return aspNetFailure(request, 'fivehundred', path);
    }
    return json(conformToShape(shapes.evaluateQuestionnaireAnswers, {
      StopScheduling: false,
      Instructions: '<div class="fmtConv"><p>Please arrive 15 minutes before your appointment.</p></div>',
      ReloadDynamicData: 2,
      HqaId: overrides.HqaIds?.[0] ?? '',
      LqfId: overrides.LqfIds?.[0] ?? '',
      ProvidersToSelect: [],
    }));
  },

  /**
   * The slot search, paged the way the capture shows: each call answers the
   * first `SEARCH_WINDOW_DAYS`-day window with openings on or after where it
   * starts, one slot per solution, and its `ContinueInfo` names the window it
   * answered. Echoed back, the next call starts the day after that window.
   * Running out of openings before the booking horizon was never reached live;
   * it answers the anonymous search's `IsStopSearch`.
   */
  'scheduling/getslots': async ({ request, path, ds }) => {
    const form = new URLSearchParams(await request.text());
    const workflow = postedWorkflow(request, ds, form);
    const pairs = postedPairs(form);
    const visitType = workflow?.data.VisitTypes.find((v) => v.ID === form.get('appointmentBuilder.Appointments[0].VisitTypeId'));
    const reason = workflow?.data.ReasonsForVisit.find((r) => r.Id === form.get('appointmentBuilder.ReasonForVisitLine'));
    const startDte = Number(form.get('startDte'));
    if (!workflow || !visitType || !reason || pairs.length === 0 || !Number.isInteger(startDte) || startDte <= 0) {
      return aspNetFailure(request, 'fivehundred', path);
    }
    if (pairs.some((p) => !reason.DirectProviderDepartmentPairIDs.includes(`${p.ProviderId}^${p.DepartmentId}`))) {
      return aspNetFailure(request, 'fivehundred', path);
    }
    if (visitType.DecisionTreeId && form.get('appointmentBuilder.Appointments[0].PatientAnswerIds[0]') !== TREE_ANSWER_ID) {
      return json({ Solutions: [], ContinueInfo: null, ErrorCode: 'LqfAnswersRequired' });
    }

    const today = todayDte();
    const horizon = today + workflow.data.WorkflowSettings.ToDaysOffset;
    const cursorEnd = Number(form.get('continueInfo.SearchRangeEndDte'));
    let from = Math.max(cursorEnd > 0 ? cursorEnd + 1 : startDte, today);
    while (from <= horizon && openSlotsOn(request, ds, pairs, visitType, from, today).length === 0) from++;
    if (from > horizon) {
      return json(conformToShape(shapes.schedulingGetSlots, {
        Solutions: [],
        ErrorCode: null,
        ContinueInfo: { State: 2, SearchRangeStartDte: startDte, SearchRangeEndDte: horizon, NextProviderIndex: '', IsStopSearch: true },
      }));
    }
    const to = from + SEARCH_WINDOW_DAYS - 1;
    const slots: Json[] = [];
    for (let dte = from; dte <= to; dte++) slots.push(...openSlotsOn(request, ds, pairs, visitType, dte, today));
    slots.sort((a, b) => (instantMs(a.DateTime) ?? 0) - (instantMs(b.DateTime) ?? 0));
    return json(conformToShape(shapes.schedulingGetSlots, {
      Solutions: slots.map((s) => ({ Slots: [s], HasPassedFilterCheck: true })),
      ErrorCode: null,
      ContinueInfo: { State: 1, SearchRangeStartDte: from, SearchRangeEndDte: to, NextProviderIndex: '', IsStopSearch: false },
    }));
  },

  /** Hold a slot for `HOLD_MINUTES`; the key comes back on review and schedule. */
  'scheduling/reserveappointment': async ({ request, path, ds }) => {
    const form = new URLSearchParams(await request.text());
    const workflow = postedWorkflow(request, ds, form);
    const wanted = workflow ? postedSlot(request, ds, form, workflow.data) : null;
    if (!wanted) return aspNetFailure(request, 'fivehundred', path);
    if (!wanted.open) return refused('IsSuccess');
    const key = `RES-${++state.schedulingCounter}`;
    changesFor(request).holds[key] = { providerId: wanted.pair.ProviderId, departmentId: wanted.pair.DepartmentId, instantMs: wanted.ms };
    return json(conformToShape(shapes.reserveAppointment, {
      IsSuccess: true,
      Error: ALWAYS_PRESENT_ERROR,
      Reservations: [{ ReservationKey: key, ReservationExpirationTimeString: clockString(Date.now() + HOLD_MINUTES * 60_000) }],
    }));
  },

  'scheduling/reviewappointment': async ({ request, path, ds }) => {
    const form = new URLSearchParams(await request.text());
    const workflow = postedWorkflow(request, ds, form);
    const visitType = workflow?.data.VisitTypes.find((v) => v.ID === form.get('appointmentBuilder.Appointments[0].VisitTypeId'));
    if (!workflow || !visitType) return aspNetFailure(request, 'fivehundred', path);
    const held = postedHold(request, form);
    if (!held) return refused('Success');
    return json(reviewBody(visitType, held.hold.instantMs, ''));
  },

  /**
   * Cancel what the posted `datList` names. A real `Dat` is encrypted and says
   * which appointment it is; this fake's `Dat` is the visit's day number, which
   * two visits on one day share, so it is matched against the visit whose cancel
   * page was opened last — the order the page itself makes the calls in. The
   * capture's success answered `DepartmentPhone: null`. A Dat that names
   * nothing cancellable was never captured: the success shape with the flag down.
   */
  'visits/cancel/cancelappointmentdirect': async ({ request, path, ds }) => {
    let posted: Json;
    try {
      posted = JSON.parse(await request.text()) as Json;
    } catch {
      return aspNetFailure(request, 'fivehundred', path);
    }
    const dats = String(posted.datList ?? '').split('^');
    const changes = changesFor(request);
    const visit = upcomingRows(request, ds).find((v) => v.Csn === changes.cancelPageCsn);
    if (!visit || visit.CanDirectlyCancel !== true || !dats.includes(String(visit.Dat))) {
      return json(conformToShape(shapes.cancelAppointmentDirect, { Success: false, DepartmentPhone: embeddedPhone(visit ?? {}), Error: null }));
    }
    changes.cancelledCsns.push(String(visit.Csn));
    changes.cancelPageCsn = null;
    return json(conformToShape(shapes.cancelAppointmentDirect, { Success: true, DepartmentPhone: null, Error: null }));
  },

  /** Book the held slot; on a reschedule, the original leaves the calendar in the same step. */
  'scheduling/scheduleappointment': async ({ request, path, ds }) => {
    const form = new URLSearchParams(await request.text());
    const workflow = postedWorkflow(request, ds, form);
    const visitType = workflow?.data.VisitTypes.find((v) => v.ID === form.get('appointmentBuilder.Appointments[0].VisitTypeId'));
    if (!workflow || !visitType) return aspNetFailure(request, 'fivehundred', path);
    const held = postedHold(request, form);
    if (!held) return refused('Success');

    const changes = changesFor(request);
    delete changes.holds[held.key];
    const provider = workflow.data.Providers.find((p) => p.ID === held.hold.providerId);
    const department = workflow.data.Departments.find((d) => d.ID === held.hold.departmentId);
    const csn = `CSN-SCHED-${++state.schedulingCounter}`;
    const wall = new Date(held.hold.instantMs);
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: CLINIC_TIME_ZONE, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
    }).formatToParts(wall);
    const at = (type: string) => Number(parts.find((p) => p.type === type)!.value);
    changes.booked.push(scheduledVisitRow({
      csn,
      primaryDate: primaryDate(toEpicDte(new Date(Date.UTC(at('year'), at('month') - 1, at('day')))), at('hour'), at('minute')),
      visitTypeName: visitType.DisplayName,
      durationMinutes: SLOT_MINUTES,
      arrivalTime: clockString(held.hold.instantMs - ARRIVE_EARLY_MINUTES * 60_000),
      providerName: provider?.Name ?? '',
      providerId: held.hold.providerId,
      departmentId: held.hold.departmentId,
      departmentName: department?.Name ?? '',
    }));
    if (workflow.original) changes.movedAwayCsns.push(String(workflow.original.Csn));
    return json(reviewBody(visitType, held.hold.instantMs, csn));
  },
};
