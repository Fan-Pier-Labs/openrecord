// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/** The `Visits` group — appointments, the notes written at them, and the AVS. */

import {
  fetchUpcomingVisitsRaw,
  fetchPastVisitsRaw,
  upcomingVisitsProcessor,
  pastVisitsProcessor,
} from '../../../../scrapers/myChart/chart/visits/visits';
import {
  fetchVisitNotesRaw,
  fetchNoteContentRaw,
  fetchVisitAvsRaw,
  visitNotesProcessor,
  noteContentProcessor,
} from '../../../../scrapers/myChart/chart/notes/notes';
import {
  fetchSchedulingOptionsRaw,
  fetchAppointmentSlotsRaw,
  scheduleAppointment,
} from '../../../../scrapers/myChart/chart/scheduling/scheduling';
import { schedulingOptionsProcessor, appointmentSlotsProcessor } from '../../../../scrapers/myChart/chart/scheduling/scheduling.processor';
import { cancelAppointment } from '../../../../scrapers/myChart/chart/scheduling/cancelAppointment';
import { num, optStr, requireStr } from '../args';
import type { CapabilityArgs, CapabilityImpl } from '../types';

/** `start_date` as YYYY-MM-DD, read as that calendar day. */
function optDate(args: CapabilityArgs, name: string): Date | undefined {
  const v = optStr(args, name);
  if (v === undefined) return undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || !Number.isFinite(Date.parse(`${v}T00:00:00Z`))) {
    throw new Error(`Argument "${name}" must be a date as YYYY-MM-DD; received "${v}".`);
  }
  return new Date(`${v}T00:00:00Z`);
}

const SLOT_START_PARAM = {
  name: 'slot_start_utc',
  type: 'string',
  description: 'The chosen slot’s DisplayDateTimeUtc from get_appointment_slots, e.g. "2027-03-09T14:30:00Z".',
  required: true,
} as const;

const COMMENTS_PARAM = {
  name: 'comments',
  type: 'string',
  description:
    'Reason-for-visit comments for the clinic, in the patient’s words. Some organizations require them (the call ' +
    'says so and books nothing without them); up to the length MyChart allows, 500 characters on the instance seen.',
} as const;

export const VISIT_CAPABILITIES: readonly CapabilityImpl[] = [
  {
    id: 'get_upcoming_visits',
    title: 'Upcoming visits',
    description: 'Upcoming appointments.',
    kind: 'read',
    group: 'Visits',
    params: [],
    run: (request) => fetchUpcomingVisitsRaw(request),
    processor: upcomingVisitsProcessor,
  },
  {
    id: 'get_past_visits',
    title: 'Past visits',
    description:
      'Every past visit MyChart holds, newest first. `hasOlderVisits` says whether the page cap stopped the walk before the end.',
    kind: 'read',
    group: 'Visits',
    params: [],
    run: (request) => fetchPastVisitsRaw(request),
    processor: pastVisitsProcessor,
  },
  {
    id: 'get_visit_notes',
    title: 'Visit notes',
    description:
      'List the clinical notes (operative, progress, anesthesia, …) attached to a past visit. Returns lrpID and, per note, hnoID and hnoDAT — pass those to get_note_content.',
    kind: 'read',
    group: 'Visits',
    params: [{ name: 'csn', type: 'string', description: 'Visit CSN (encounter id) from get_past_visits.', required: true }],
    run: (request, args) => fetchVisitNotesRaw(request, requireStr(args, 'csn')),
    processor: visitNotesProcessor,
  },
  {
    id: 'get_note_content',
    title: 'Note content',
    description: 'Fetch the rendered content of a single clinical note listed by get_visit_notes.',
    kind: 'read',
    group: 'Visits',
    params: [
      { name: 'csn', type: 'string', description: 'Visit CSN from get_past_visits.', required: true },
      { name: 'lrp_id', type: 'string', description: 'lrpID from get_visit_notes.', required: true },
      { name: 'hno_id', type: 'string', description: 'hnoID of the chosen note.', required: true },
      { name: 'hno_dat', type: 'string', description: 'hnoDAT of the chosen note.', required: true },
    ],
    run: (request, args) =>
      fetchNoteContentRaw(request, {
        csn: requireStr(args, 'csn'),
        lrpId: requireStr(args, 'lrp_id'),
        hnoId: requireStr(args, 'hno_id'),
        hnoDat: requireStr(args, 'hno_dat'),
      }),
    processor: noteContentProcessor,
  },
  {
    id: 'get_visit_avs',
    title: 'After Visit Summary',
    description: 'The After Visit Summary for a past visit.',
    kind: 'read',
    group: 'Visits',
    params: [{ name: 'csn', type: 'string', description: 'Visit CSN from get_past_visits.', required: true }],
    run: (request, args) => fetchVisitAvsRaw(request, requireStr(args, 'csn')),
    processor: noteContentProcessor,
  },
  {
    id: 'get_scheduling_options',
    title: 'Scheduling options',
    description:
      'The providers this patient has seen before that MyChart lets them book online, with each one’s locations and ' +
      'the reasons for visit it can be booked for. Start here: pass a provider ID and reason Id to get_appointment_slots.',
    kind: 'read',
    group: 'Visits',
    params: [],
    run: (request) => fetchSchedulingOptionsRaw(request),
    processor: schedulingOptionsProcessor,
  },
  {
    id: 'get_appointment_slots',
    title: 'Open appointment times',
    description:
      'Open appointment times with one provider for one reason for visit, earliest first, searched the way MyChart’s ' +
      'Schedule an Appointment page does. Each page of the search is the next window that has openings, so the ' +
      'results can jump weeks or months. With reschedule_csn, the times that appointment can be moved to.',
    kind: 'read',
    group: 'Visits',
    params: [
      { name: 'provider_id', type: 'string', description: 'A provider ID from get_scheduling_options. Optional with reschedule_csn.' },
      {
        name: 'reason_for_visit_id',
        type: 'string',
        description: 'A reason Id from get_scheduling_options. Optional where the provider offers exactly one.',
      },
      { name: 'start_date', type: 'string', description: 'First day to search, YYYY-MM-DD. Defaults to today.' },
      { name: 'reschedule_csn', type: 'string', description: 'Search times to move this appointment to: a Csn from get_upcoming_visits.' },
      { name: 'max_pages', type: 'number', description: 'Search windows to walk (default 10).', min: 1, max: 30 },
    ],
    run: (request, args) => {
      const startDate = optDate(args, 'start_date');
      return fetchAppointmentSlotsRaw(request, {
        providerId: optStr(args, 'provider_id'),
        reasonForVisitId: optStr(args, 'reason_for_visit_id'),
        rescheduleCsn: optStr(args, 'reschedule_csn'),
        maxPages: num(args, 'max_pages', 10),
        ...(startDate ? { startDate } : {}),
      });
    },
    processor: appointmentSlotsProcessor,
  },
  {
    id: 'schedule_appointment',
    title: 'Book an appointment',
    description:
      'Book one open time from get_appointment_slots with a provider the patient has seen before. Confirm the provider, ' +
      'date, time and location with the patient first: this creates a real appointment on the clinic’s calendar. It ' +
      'bills the insurance on file, as MyChart’s own form does by default. The slot is re-checked, held, reviewed by ' +
      'MyChart and booked, and the result is read back out of Upcoming Visits — a success from MyChart alone is not ' +
      'treated as proof. Every refusal comes back as an error naming the reason, with nothing booked.',
    kind: 'write',
    group: 'Visits',
    params: [
      { name: 'provider_id', type: 'string', description: 'The provider ID the slot was searched for.', required: true },
      { name: 'reason_for_visit_id', type: 'string', description: 'The reason Id the slot was searched for. Optional where the provider offers exactly one.' },
      SLOT_START_PARAM,
      { name: 'department_id', type: 'string', description: 'The slot’s DepartmentId, where the provider books at more than one location.' },
      COMMENTS_PARAM,
    ],
    run: async (request, args) => {
      const { result } = await scheduleAppointment(request, {
        providerId: requireStr(args, 'provider_id'),
        reasonForVisitId: optStr(args, 'reason_for_visit_id'),
        slotStartUtc: requireStr(args, 'slot_start_utc'),
        departmentId: optStr(args, 'department_id'),
        comments: optStr(args, 'comments'),
      });
      return result;
    },
  },
  {
    id: 'reschedule_appointment',
    title: 'Reschedule an appointment',
    description:
      'Move an upcoming appointment MyChart lets the patient reschedule online (CanReschedule true in get_upcoming_visits) to ' +
      'an open time from get_appointment_slots with reschedule_csn. Confirm the new time with the patient first. ' +
      'MyChart moves it in one step; the new time is read back out of Upcoming Visits, and originalStillListed says ' +
      'whether the old one is still on the list.',
    kind: 'write',
    group: 'Visits',
    params: [
      { name: 'csn', type: 'string', description: 'The appointment’s Csn from get_upcoming_visits.', required: true },
      SLOT_START_PARAM,
      { name: 'provider_id', type: 'string', description: 'Only where MyChart offers more than one provider for the move.' },
      { name: 'reason_for_visit_id', type: 'string', description: 'Only where MyChart does not carry the original reason over.' },
      COMMENTS_PARAM,
      { name: 'reschedule_reason', type: 'string', description: 'A reschedule reason value, where the organization requires one (the call lists them).' },
    ],
    run: async (request, args) => {
      const { result } = await scheduleAppointment(request, {
        rescheduleCsn: requireStr(args, 'csn'),
        slotStartUtc: requireStr(args, 'slot_start_utc'),
        providerId: optStr(args, 'provider_id'),
        reasonForVisitId: optStr(args, 'reason_for_visit_id'),
        comments: optStr(args, 'comments'),
        rescheduleReason: optStr(args, 'reschedule_reason'),
      });
      return result;
    },
  },
  {
    id: 'cancel_appointment',
    title: 'Cancel an appointment',
    description:
      'Cancel an upcoming appointment MyChart lets the patient cancel online (CanDirectlyCancel true in get_upcoming_visits). ' +
      'Confirm with the patient first: this cannot be undone, and the time may not be open again. The cancellation is ' +
      'checked against Upcoming Visits afterwards. Appointments MyChart links to this one are left booked and listed.',
    kind: 'write',
    group: 'Visits',
    params: [
      { name: 'csn', type: 'string', description: 'The appointment’s Csn from get_upcoming_visits.', required: true },
      { name: 'comments', type: 'string', description: 'Optional note for the clinic, up to 254 characters.' },
      { name: 'reason', type: 'string', description: 'A cancel reason value, where the organization requires one (the call lists them).' },
    ],
    run: async (request, args) => {
      const { result } = await cancelAppointment(request, {
        csn: requireStr(args, 'csn'),
        comments: optStr(args, 'comments'),
        reason: optStr(args, 'reason'),
      });
      return result;
    },
  },
];
