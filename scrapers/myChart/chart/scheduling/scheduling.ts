// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Post-login self-scheduling: the open times a provider you have seen before
 * offers, booking one, and moving an existing appointment to another.
 *
 * Every request here is one MyChart's own "Schedule an Appointment" page
 * makes, in the order it makes them; the README in this folder has the
 * captured exchange. The flow is the logged-in half of the API the prelogin
 * package reads anonymously — Epic's client prefixes the same action names
 * with `Scheduling/Anonymous/` for a guest — so the form encoding, the
 * questionnaire gate and the paging cursor all behave as documented there.
 *
 * Booking is a write on a live clinic's calendar, so:
 *
 *  - the slot is re-found by a fresh search rather than trusted from a list a
 *    caller may have read an hour ago, and reserved before anything else;
 *  - MyChart's own refusals (its `Success: false` and the patient-friendly
 *    message beside it) are thrown with a code, never read as success;
 *  - the booking is proven by reading Upcoming Visits back — a 200 from
 *    `ScheduleAppointment` is not the receipt (`MYCHART_WRITE_NOT_CONFIRMED`).
 *
 * Nothing here answers a screening question. When a visit type's decision
 * tree asks one, the search stops and says so, exactly as the prelogin walk
 * refuses to put words in a patient's mouth.
 */

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, bodyOf, type RawResponse } from '../../core/rawResponse';
import { encodeForm } from '../../prelogin/preloginSession';
import { htmlToText } from '../../processors/htmlText';
import { list, rec } from '../../processors/read';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';
import { CodedError } from '../../../../shared/detailedError';
import { toEpicDte, toEpicDteLocal } from '../../../../shared/epicDate';
import { fetchUpcomingVisitsRaw } from '../visits/visits';
import {
  appointmentSlotsProcessor,
  bookableReasons,
  schedulingOptionsProcessor,
  type AppointmentSlotsStandard,
  type SchedulingOptionsStandard,
} from './scheduling.processor';
import type {
  DecisionTreeNextStep,
  EvaluateQuestionnaireAnswers,
  GetSchedulingWorkflowData,
  GetSlots,
  ReserveAppointment,
  ScheduleResult,
  SchedulingError,
  SchedulingDepartment,
  SchedulingPair,
  SchedulingProvider,
  SchedulingReasonForVisit,
  SchedulingSlot,
  SchedulingVisitType,
} from './mychart.types';

export { appointmentSlotsProcessor, bookableReasons, schedulingOptionsProcessor } from './scheduling.processor';
export type { AppointmentSlotStandard, AppointmentSlotsStandard, SchedulingDepartmentStandard, SchedulingOptionsStandard, SchedulingProviderStandard } from './scheduling.processor';

const WORKFLOW_EXISTING_PROVIDER = 1;
const WORKFLOW_RESCHEDULE = 6;
/** `traversalInfo.SourceWorkflow` the scheduling page sends for a visit type's tree. */
const DECISION_TREE_SOURCE_SCHEDULING = 5;
const DEFAULT_MAX_PAGES = 10;

// ── Context ──────────────────────────────────────────────────────────────────

export interface SchedulingSelection {
  /** A provider `ID` from get_scheduling_options. Optional when rescheduling. */
  providerId?: string | undefined;
  /** A reason-for-visit `Id`. Optional where the provider offers exactly one. */
  reasonForVisitId?: string | undefined;
  /** Move this appointment instead of booking a new one: a `Csn` from get_upcoming_visits. */
  rescheduleCsn?: string | undefined;
}

interface SchedulingContext {
  collector: RawCollector;
  token: string;
  data: GetSchedulingWorkflowData;
  provider: SchedulingProvider;
  reason: SchedulingReasonForVisit;
  visitType: SchedulingVisitType;
  pairs: SchedulingPair[];
  rescheduleCsn: string | null;
  rescheduleDat: string | null;
  lqfIds: string[];
  patientAnswerIds: string[];
}

/** POST a form the way the page's `$$WPUtil.postify` does, and insist on a JSON object back. */
async function postSchedulingForm<T>(
  collector: RawCollector,
  path: string,
  token: string,
  data: Record<string, unknown>,
): Promise<T> {
  const { body } = await collector.send({
    path,
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      __RequestVerificationToken: token,
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: encodeForm(data),
  });
  if (body === null || typeof body !== 'object') {
    throw new CodedError(
      'MYCHART_NOT_IMPLEMENTED',
      `MyChart answered ${path} with something other than a JSON object, so nothing was read from it.`,
    );
  }
  return body as T;
}

function workflow(ctx: Pick<SchedulingContext, 'rescheduleCsn' | 'rescheduleDat'>): Record<string, unknown> {
  return {
    Type: ctx.rescheduleCsn ? WORKFLOW_RESCHEDULE : WORKFLOW_EXISTING_PROVIDER,
    IsGuest: false,
    IsAnonymous: false,
    IsFromPrelogin: false,
    ...(ctx.rescheduleCsn
      ? {
          RescheduleDat: ctx.rescheduleDat,
          // The page reads its controller params off its own query string.
          SchedulingControllerParams: { workflow: 'reschedule', csn: ctx.rescheduleCsn },
        }
      : {}),
    IsAuthenticatedWidget: false,
  };
}

function describeOptions(options: Array<{ reason: SchedulingReasonForVisit }>): string {
  return options.map((o) => `${o.reason.Id} (${o.reason.Title ?? 'untitled'})`).join(', ');
}

async function openSchedulingContext(request: MyChartRequest, selection: SchedulingSelection): Promise<SchedulingContext> {
  const collector = new RawCollector(request);
  const rescheduleCsn = selection.rescheduleCsn?.trim() || null;
  const page = rescheduleCsn ? `/Scheduling?workflow=reschedule&csn=${encodeURIComponent(rescheduleCsn)}` : '/Scheduling';
  const token = await collector.pageToken(page);
  const data = await postSchedulingForm<GetSchedulingWorkflowData>(
    collector,
    '/Scheduling/GetSchedulingWorkflowData',
    token,
    rescheduleCsn ? { schedulingParameters: { workflow: 'reschedule', csn: rescheduleCsn }, nonce: '' } : { nonce: '' },
  );

  const providers = list(data.Providers).map((p) => rec<SchedulingProvider>(p));
  const rescheduleDat = rescheduleCsn ? (data.OriginalAppointmentInfo?.Dat ?? null) : null;
  if (rescheduleCsn && !rescheduleDat) {
    throw new CodedError(
      'MYCHART_NO_SCHEDULING_SELECTION',
      'MyChart did not offer to reschedule that appointment online: it answered the reschedule workflow without ' +
        'the original appointment. Check CanReschedule on the visit in get_upcoming_visits, or call the clinic. Nothing was changed.',
    );
  }

  // A reschedule keeps the provider unless the caller names one; MyChart's own
  // reschedule page offers only the original provider on the instances seen.
  const provider = selection.providerId
    ? providers.find((p) => p.ID === selection.providerId)
    : providers.length === 1
      ? providers[0]
      : undefined;
  if (!provider?.ID) {
    const offered = providers.map((p) => `${p.ID} (${p.Name ?? 'unnamed'})`).join(', ') || 'none';
    throw new CodedError(
      'MYCHART_NO_SCHEDULING_SELECTION',
      (selection.providerId
        ? 'That provider is not one this account can book online.'
        : 'More than one provider can be booked, so provider_id has to say which.') +
        ` Bookable providers: ${offered}. Nothing was booked.`,
    );
  }

  const options = bookableReasons(data, provider.ID);
  const wantedReasonId = selection.reasonForVisitId ?? data.OriginalAppointmentInfo?.SingleReasonForVisitId ?? undefined;
  const chosen = wantedReasonId
    ? options.find((o) => o.reason.Id === wantedReasonId)
    : options.length === 1
      ? options[0]
      : undefined;
  if (!chosen) {
    throw new CodedError(
      'MYCHART_NO_SCHEDULING_SELECTION',
      (options.length === 0
        ? 'MyChart offers no reason for visit that books this provider directly online.'
        : wantedReasonId
          ? `That reason for visit does not book this provider directly. It offers: ${describeOptions(options)}.`
          : `This provider can be booked for more than one reason, so reason_for_visit_id has to say which: ${describeOptions(options)}.`) +
        ' Nothing was booked.',
    );
  }

  const visitType = list(data.VisitTypes)
    .map((v) => rec<SchedulingVisitType>(v))
    .find((v) => v.ID === chosen.reason.DefaultVisitTypeId);
  if (!visitType?.ID) {
    throw new CodedError(
      'MYCHART_NOT_IMPLEMENTED',
      'MyChart named a visit type for that reason for visit and then did not describe it, so no search was run.',
    );
  }

  const ctx: SchedulingContext = {
    collector,
    token,
    data,
    provider,
    reason: chosen.reason,
    visitType,
    pairs: chosen.pairs.map((p) => ({ ProviderId: p.ProviderId ?? '', DepartmentId: p.DepartmentId ?? '', IsTeamMember: p.IsTeamMember === true })),
    rescheduleCsn,
    rescheduleDat,
    lqfIds: [],
    patientAnswerIds: [],
  };
  if (visitType.DecisionTreeId) await clearQuestionnaire(ctx, visitType.DecisionTreeId);
  return ctx;
}

/**
 * Walk the visit type's decision tree, which the page does before every
 * search. On the instances seen it completes on the first step with no
 * question (the tree only routes); one that asks something is refused, not
 * answered.
 */
async function clearQuestionnaire(ctx: SchedulingContext, treeId: string): Promise<void> {
  const step = await postSchedulingForm<DecisionTreeNextStep>(ctx.collector, '/DecisionTrees/DecisionTree/NextStep', ctx.token, {
    traversalInfo: {
      TreeID: treeId,
      IsTraversalComplete: false,
      SourceWorkflow: DECISION_TREE_SOURCE_SCHEDULING,
      TreeWasDirty: false,
      TreeWasLocked: false,
      RestartTree: true,
      UseInProgress: false,
      AdditionalContext: {
        VisitTypeID: ctx.visitType.ID,
        TicketID: '',
        OriginalApptDAT: ctx.rescheduleDat ?? '',
        FavoriteApptDAT: '',
        OrdersString: '',
        IsGuest: false,
        SchedulingWorkflowType: ctx.rescheduleCsn ? WORKFLOW_RESCHEDULE : WORKFLOW_EXISTING_PROVIDER,
        IsAuthenticatedWidget: false,
      },
    },
  });
  const answerId = step.TraversalInfo?.IsTraversalComplete === true ? step.TraversalInfo.TreeAnswerID : null;
  if (!answerId) {
    throw new CodedError(
      'MYCHART_SCHEDULING_QUESTIONS_REQUIRED',
      'MyChart asks screening questions before it shows times for this visit type, and OpenRecord does not ' +
        'answer clinical questions for a patient. Book this one in MyChart directly. Nothing was booked.',
    );
  }
  ctx.lqfIds = [treeId];
  ctx.patientAnswerIds = [answerId];

  const evaluated = await postSchedulingForm<EvaluateQuestionnaireAnswers>(
    ctx.collector,
    '/Scheduling/EvaluateQuestionnaireAnswers',
    ctx.token,
    {
      workflow: workflow(ctx),
      schedulingOverridesString: JSON.stringify({
        LqfIds: ctx.lqfIds,
        HqaIds: ctx.patientAnswerIds,
        OriginalPrcId: ctx.visitType.ID,
        OriginalRfv: ctx.reason.CategoryValue,
        OriginalRfvLine: ctx.reason.Id,
      }),
      nonce: '',
    },
  );
  if (evaluated.StopScheduling === true) {
    const said = evaluated.Instructions ? htmlToText(evaluated.Instructions).trim() : '';
    throw new CodedError(
      'MYCHART_SCHEDULING_REFUSED',
      `MyChart stopped scheduling this visit type online${said ? `: ${said}` : '.'} Nothing was booked.`,
    );
  }
}

function departmentOf(ctx: SchedulingContext, departmentId: string | undefined): SchedulingDepartment | undefined {
  return list(ctx.data.Departments)
    .map((d) => rec<SchedulingDepartment>(d))
    .find((d) => d.ID === departmentId);
}

function appointmentBuilder(
  ctx: SchedulingContext,
  extra: { slot?: SchedulingSlot; searchStartDte?: number; pairs?: SchedulingPair[] } = {},
): Record<string, unknown> {
  const pairs = extra.pairs ?? ctx.pairs;
  return {
    Appointments: [
      {
        VisitTypeId: ctx.visitType.ID,
        ...(ctx.rescheduleDat ? { RescheduleDat: ctx.rescheduleDat } : {}),
        ProviderDepartmentPairs: pairs,
        Slot: extra.slot ? slotRequestObject(extra.slot) : '',
        LqfIds: ctx.lqfIds,
        PatientAnswerIds: ctx.patientAnswerIds,
        OriginalVisitTypeId: ctx.visitType.ID,
        SearchStartDte: extra.searchStartDte ?? '',
        SelectedTelehealthMode: ctx.visitType.DefaultTelehealthMode ?? 1,
        CanSkipLicensureCheck: true,
      },
    ],
    ReasonForVisitLine: ctx.reason.Id,
    ReasonForVisitValue: ctx.reason.CategoryValue,
    ReasonForVisitAllowProviderSelection: ctx.reason.AllowProviderSelect === true,
    UseInsuranceForVisit: '',
    SchedulingPhone: departmentOf(ctx, pairs[0]?.DepartmentId)?.PhoneNumber ?? '',
    ClientIANATimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

/**
 * A slot as the page's `Slot.toRawRequestObject` sends it back: the fields it
 * names, in its order, nothing else. Flags it nulls when false are left out,
 * as the encoder drops nulls.
 */
export function slotRequestObject(slot: SchedulingSlot): Record<string, unknown> {
  return {
    VisitTypeId: slot.VisitTypeId,
    DepartmentId: slot.DepartmentId,
    ProviderId: slot.ProviderId,
    SlotProviderIds: slot.SlotProviderIds && slot.SlotProviderIds.length > 0 ? slot.SlotProviderIds : null,
    DateTime: slot.DateTime,
    Dte: slot.Dte,
    InternalStartTime: slot.InternalStartTime,
    ArrivalTime: slot.ArrivalTime,
    ArrivalDteUtc: slot.ArrivalDteUtc,
    ArrivalTimeUtc: slot.ArrivalTimeUtc,
    StartTime: slot.StartTime,
    LengthInMinutes: slot.LengthInMinutes,
    ReservationExpirationTimeString: slot.ReservationExpirationTimeString ?? null,
    ReservationKey: slot.ReservationKey ?? null,
    TimeString: slot.TimeString,
    DateString: slot.DateString,
    TimeZoneMarker: slot.TimeZoneMarker,
    PrimaryProvLengthInMin: slot.PrimaryProvLengthInMin,
    IsApptSrchHeld: slot.IsApptSrchHeld ? true : null,
    VisitIndex: slot.VisitIndex,
    IsPreselected: slot.IsPreselected ? true : null,
    ClientDatabaseMinuteOffset: slot.ClientDatabaseMinuteOffset,
    IsRequest: slot.IsRequest ? true : null,
    TelehealthMode: slot.TelehealthMode,
  };
}

/** Whether the server has nothing more to walk: it said so, or it handed back the cursor it was sent. */
function searchFinished(previous: GetSlots['ContinueInfo'], next: GetSlots['ContinueInfo']): boolean {
  if (!next || next.IsStopSearch === true) return true;
  return previous !== null && previous !== undefined && JSON.stringify(previous) === JSON.stringify(next);
}

/**
 * Page `GetSlots` from `startDte`, handing each page to `onPage`; stops when
 * the server is done, `onPage` returns true, or `maxPages` is reached.
 */
async function searchSlots(
  ctx: SchedulingContext,
  startDte: number,
  maxPages: number,
  onPage: (slots: SchedulingSlot[], page: GetSlots) => boolean,
): Promise<{ pages: number; complete: boolean }> {
  let cursor: GetSlots['ContinueInfo'] = null;
  let pages = 0;
  while (pages < maxPages) {
    const page: GetSlots = await postSchedulingForm<GetSlots>(ctx.collector, '/Scheduling/GetSlots', ctx.token, {
      workflow: workflow(ctx),
      appointmentBuilder: appointmentBuilder(ctx),
      startDte,
      useSchedulingPreferences: false,
      ...(cursor ? { continueInfo: cursor } : {}),
    });
    pages++;
    const slots = list(page.Solutions).flatMap((s) => list(rec(s).Slots).map((v) => rec<SchedulingSlot>(v)));
    if (onPage(slots, page)) return { pages, complete: false };
    if (page.ErrorCode !== null && page.ErrorCode !== undefined && page.ErrorCode !== 0 && page.ErrorCode !== '') {
      return { pages, complete: false };
    }
    if (searchFinished(cursor, page.ContinueInfo)) return { pages, complete: true };
    cursor = page.ContinueInfo ?? null;
  }
  return { pages, complete: false };
}

// ── Reads ────────────────────────────────────────────────────────────────────

/** Who can be booked online, and for what: the workflow data the page opens with. */
export async function fetchSchedulingOptionsRaw(request: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(request);
  const token = await collector.pageToken('/Scheduling');
  await postSchedulingForm(collector, '/Scheduling/GetSchedulingWorkflowData', token, { nonce: '' });
  return collector.toRaw();
}

export const processSchedulingOptions = processorFor(schedulingOptionsProcessor, 'fetchSchedulingOptionsRaw');

/** `fetchSchedulingOptionsRaw`, then `processSchedulingOptions` in `mode` (default `json`). */
export async function getSchedulingOptions<M extends OutputMode = 'json'>(
  request: MyChartRequest,
  { mode }: ModeOption<M> = {},
): Promise<ModeOutput<SchedulingOptionsStandard, M>> {
  return processSchedulingOptions(await fetchSchedulingOptionsRaw(request), mode);
}

export interface AppointmentSlotsOptions extends SchedulingSelection {
  /** First day to search. Defaults to today. */
  startDate?: Date;
  /** `GetSlots` round trips. Each answers the next window that has openings, so this is not a day count. */
  maxPages?: number;
}

/** Open times for one provider and reason for visit, searched the way the page does. */
export async function fetchAppointmentSlotsRaw(request: MyChartRequest, options: AppointmentSlotsOptions): Promise<RawResponse> {
  const ctx = await openSchedulingContext(request, options);
  // Today off the wall clock, not UTC: late in the evening UTC is already tomorrow.
  const startDte = options.startDate ? toEpicDte(options.startDate) : toEpicDteLocal(new Date());
  await searchSlots(ctx, startDte, options.maxPages ?? DEFAULT_MAX_PAGES, () => false);
  return ctx.collector.toRaw();
}

export const processAppointmentSlots = processorFor(appointmentSlotsProcessor, 'fetchAppointmentSlotsRaw');

/** `fetchAppointmentSlotsRaw`, then `processAppointmentSlots` in `mode` (default `json`). */
export async function getAppointmentSlots<M extends OutputMode = 'json'>(
  request: MyChartRequest,
  { mode, ...options }: AppointmentSlotsOptions & ModeOption<M>,
): Promise<ModeOutput<AppointmentSlotsStandard, M>> {
  return processAppointmentSlots(await fetchAppointmentSlotsRaw(request, options), mode);
}

// ── Writes ───────────────────────────────────────────────────────────────────

export interface ScheduleAppointmentParams extends SchedulingSelection {
  /** The slot's `DisplayDateTimeUtc` from get_appointment_slots. */
  slotStartUtc: string;
  /** The slot's department, when the provider books at more than one. */
  departmentId?: string | undefined;
  /** "Reason for visit" comments. Required where MyChart requires them. */
  comments?: string | undefined;
  /** A reschedule reason, where the instance requires one. */
  rescheduleReason?: string | undefined;
}

export interface ScheduledAppointment {
  /** Whether this moved an existing appointment rather than booking a new one. */
  rescheduled: boolean;
  /** The CSN `ScheduleAppointment` answered with. */
  csn: string;
  visitTypeName: string;
  providerName: string;
  departmentName: string;
  DisplayDateTimeUtc: string;
  DateString: string;
  TimeString: string;
  TimeZoneMarker: string;
  LengthInMinutes: number | null;
  /** The appointment as Upcoming Visits lists it after booking — the receipt — in MyChart's field names. */
  upcomingVisit: Record<string, unknown>;
  /** Rescheduling only: whether the original is still listed at its old time. */
  originalStillListed?: boolean;
}

function epicInstantMs(value: unknown): number | null {
  const m = typeof value === 'string' ? /\/Date\((-?\d+)\)\//.exec(value) : null;
  return m ? Number(m[1]) : null;
}

function refusal(error: SchedulingError | null | undefined): string {
  const said = (error?.PatientFriendlyErrorMessage ?? []).join(' ').trim();
  return said ? `MyChart said: "${said}"` : 'MyChart gave no reason';
}

/** The receipt's fields: enough to say what was booked and what can be done with it next. */
const RECEIPT_FIELDS = [
  'Csn',
  'PrimaryDate',
  'Date',
  'Time',
  'ArrivalTime',
  'VisitTypeName',
  'PrimaryProviderName',
  'DurationInMinutes',
  'CanReschedule',
  'CanDirectlyCancel',
] as const;

function pickVisitFields(visit: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(RECEIPT_FIELDS.filter((k) => k in visit).map((k) => [k, visit[k]]));
}

function upcomingVisitsOf(raw: RawResponse): Array<Record<string, unknown>> {
  const body = rec(bodyOf(raw, 'LoadUpcoming'));
  return ['InProgressVisits', 'NextNDaysVisits', 'LaterVisitsList'].flatMap((k) => list(body[k]).map((v) => rec(v)));
}

/**
 * Book an open slot — or, with `rescheduleCsn`, move that appointment to it.
 *
 * Re-finds the slot by searching from its day, reserves it, has MyChart
 * review the booking, books it, then reads Upcoming Visits back and returns
 * the appointment it lists. Throws, with a code, on every refusal.
 */
export async function scheduleAppointment(
  request: MyChartRequest,
  params: ScheduleAppointmentParams,
): Promise<{ raw: RawResponse; result: ScheduledAppointment }> {
  const targetMs = Date.parse(params.slotStartUtc);
  if (!Number.isFinite(targetMs)) {
    throw new CodedError(
      'MYCHART_NO_SCHEDULING_SELECTION',
      'slot_start_utc must be a slot\'s DisplayDateTimeUtc from get_appointment_slots, e.g. "2027-03-09T14:30:00Z". Nothing was booked.',
    );
  }
  const ctx = await openSchedulingContext(request, params);

  // Search from the day before: the slot's UTC date can be a day off its local one.
  const startDte = toEpicDte(new Date(targetMs)) - 1;
  let slot: SchedulingSlot | undefined;
  await searchSlots(ctx, startDte, 4, (slots, page) => {
    slot = slots.find(
      (s) =>
        Date.parse(s.DisplayDateTimeUtc ?? '') === targetMs &&
        s.ProviderId === ctx.provider.ID &&
        (!params.departmentId || s.DepartmentId === params.departmentId),
    );
    // Past the slot's day with nothing found: it is gone.
    return slot !== undefined || (page.ContinueInfo?.SearchRangeStartDte ?? 0) > startDte + 2;
  });
  if (!slot) {
    throw new CodedError(
      'MYCHART_SLOT_UNAVAILABLE',
      'That time is no longer open with this provider. Search get_appointment_slots again and pick another. Nothing was booked.',
    );
  }
  const pairs = ctx.pairs.filter((p) => p.ProviderId === slot!.ProviderId && p.DepartmentId === slot!.DepartmentId);
  const searchStartDte = startDte;

  const reserved = await postSchedulingForm<ReserveAppointment>(ctx.collector, '/Scheduling/ReserveAppointment', ctx.token, {
    appointmentBuilder: appointmentBuilder(ctx, { slot, searchStartDte, pairs }),
    workflow: workflow(ctx),
    clientTimeZoneOffset: new Date().getTimezoneOffset(),
  });
  const reservation = list(reserved.Reservations).map((r) => rec<{ ReservationKey?: string; ReservationExpirationTimeString?: string }>(r))[0];
  if (reserved.IsSuccess !== true || !reservation?.ReservationKey) {
    throw new CodedError(
      'MYCHART_SLOT_UNAVAILABLE',
      `MyChart would not hold that time (${refusal(reserved.Error)}). Pick another from get_appointment_slots. Nothing was booked.`,
    );
  }
  const held: SchedulingSlot = {
    ...slot,
    ReservationKey: reservation.ReservationKey,
    ReservationExpirationTimeString: reservation.ReservationExpirationTimeString ?? null,
  };
  const heldUntil = held.ReservationExpirationTimeString ? ` MyChart holds the time until ${held.ReservationExpirationTimeString}, then releases it.` : '';

  // The page's insurance step, answered as its form defaults: bill the coverage on file.
  const insurance = ctx.data.WorkflowSettings?.ShowInsuranceVerificationStep === true
    ? { UseInsuranceForVisit: 1, CompletedInsuranceVerificationStep: true }
    : {};
  const builder = { ...appointmentBuilder(ctx, { slot: held, searchStartDte, pairs }), ...insurance };

  const review = await postSchedulingForm<ScheduleResult>(ctx.collector, '/Scheduling/ReviewAppointment', ctx.token, {
    workflow: workflow(ctx),
    appointmentBuilder: builder,
    nonce: '',
  });
  if (review.Success !== true) {
    throw new CodedError(
      'MYCHART_SCHEDULING_REFUSED',
      `MyChart refused that booking when reviewing it (${refusal(review.Error)}). Nothing was booked.${heldUntil}`,
    );
  }
  const comments = params.comments?.trim() ?? '';
  const commentRules = review.CommentsSettings;
  if (commentRules?.AreCommentsRequired === true && !comments) {
    throw new CodedError(
      'MYCHART_SCHEDULING_DETAILS_REQUIRED',
      'This MyChart requires reason-for-visit comments to book, so pass `comments` (a short note for the clinic, ' +
        `up to ${commentRules.MaxCommentsLength ?? 500} characters). Nothing was booked.${heldUntil}`,
    );
  }
  if (comments && commentRules?.MaxCommentsLength && comments.length > commentRules.MaxCommentsLength) {
    throw new CodedError(
      'MYCHART_SCHEDULING_DETAILS_REQUIRED',
      `comments is ${comments.length} characters and this MyChart takes at most ${commentRules.MaxCommentsLength}. Nothing was booked.${heldUntil}`,
    );
  }
  const settings = ctx.data.WorkflowSettings;
  if (ctx.rescheduleCsn && settings?.RequireRescheduleReason === true && !params.rescheduleReason) {
    const offered = list(settings.RescheduleReasons).map((r) => `${rec(r).Value} (${rec(r).Title})`).join(', ');
    throw new CodedError(
      'MYCHART_SCHEDULING_DETAILS_REQUIRED',
      `This MyChart requires a reschedule reason, so pass reschedule_reason: one of ${offered || 'the values it lists'}. Nothing was changed.${heldUntil}`,
    );
  }

  const scheduled = await postSchedulingForm<ScheduleResult>(ctx.collector, '/Scheduling/ScheduleAppointment', ctx.token, {
    workflow: workflow(ctx),
    appointmentBuilder: {
      ...builder,
      ...(comments ? { SchedulingComments: comments } : {}),
      ...(params.rescheduleReason ? { RescheduleReason: params.rescheduleReason } : {}),
    },
    nonce: '',
  });
  if (scheduled.Success !== true) {
    throw new CodedError(
      'MYCHART_SCHEDULING_REFUSED',
      `MyChart refused the booking (${refusal(scheduled.Error)}). Treat the appointment as NOT booked.${heldUntil}`,
    );
  }

  // The receipt: the appointment as Upcoming Visits lists it now.
  const slotMs = epicInstantMs(held.DateTime) ?? targetMs;
  const providerName = ctx.provider.Name ?? '';
  const visits = upcomingVisitsOf(await fetchUpcomingVisitsRaw(request));
  const booked = visits.find((v) => epicInstantMs(v.Instant) === slotMs && v.PrimaryProviderName === providerName);
  if (!booked) {
    throw new CodedError(
      'MYCHART_WRITE_NOT_CONFIRMED',
      'MyChart answered the booking with a success and then listed no appointment at that time in Upcoming Visits. ' +
        'Treat it as NOT booked and do not tell the patient it is scheduled; check MyChart or call the clinic.',
    );
  }
  const csn = list(scheduled.Appointments).map((a) => rec(a).CSN).find((c): c is string => typeof c === 'string') ?? '';
  const department = departmentOf(ctx, held.DepartmentId);
  return {
    raw: ctx.collector.toRaw(),
    result: {
      rescheduled: ctx.rescheduleCsn !== null,
      csn,
      visitTypeName: typeof booked.VisitTypeName === 'string' ? booked.VisitTypeName : (ctx.visitType.DisplayName ?? ''),
      providerName,
      departmentName: department?.Name ?? '',
      DisplayDateTimeUtc: held.DisplayDateTimeUtc ?? params.slotStartUtc,
      DateString: held.DateString ?? '',
      TimeString: held.TimeString ?? '',
      TimeZoneMarker: held.TimeZoneMarker ?? '',
      LengthInMinutes: typeof held.LengthInMinutes === 'number' ? held.LengthInMinutes : null,
      upcomingVisit: pickVisitFields(booked),
      ...(ctx.rescheduleCsn
        ? { originalStillListed: visits.some((v) => v.Csn === ctx.rescheduleCsn && epicInstantMs(v.Instant) !== slotMs) }
        : {}),
    },
  };
}
