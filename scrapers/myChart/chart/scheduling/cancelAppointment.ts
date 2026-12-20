// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Cancelling an upcoming appointment the way MyChart's own Cancel button does:
 * the cancel page, which carries the appointment's `Dat` in an inline JSON
 * blob, then one JSON POST. The README in this folder has the captured exchange.
 *
 * Like booking, a cancellation is proven by reading Upcoming Visits back,
 * never by MyChart's `Success: true` alone.
 */

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, bodyOf, type RawResponse } from '../../core/rawResponse';
import { requireVerificationToken } from '../../core/util';
import { list, rec } from '../../processors/read';
import { CodedError } from '../../../../shared/detailedError';
import { fetchUpcomingVisitsRaw } from '../visits/visits';
import type { CancelAppointmentDirectResult, CancelAppointmentPage, CancelPageAppointment } from './mychart.types';

/** The comments box's limit, from MyChart's own cancel controller. */
const MAX_CANCEL_COMMENTS = 254;

export interface CancelAppointmentParams {
  /** The appointment's `Csn` from get_upcoming_visits. */
  csn: string;
  /** A note for the clinic, where the organization allows one. */
  comments?: string | undefined;
  /** A cancel reason's `Value`, where the organization lists reasons. */
  reason?: string | undefined;
}

export interface CancelledAppointment {
  csn: string;
  /** What the cancel page said it would cancel, in MyChart's field names. */
  cancelled: Array<Record<string, unknown>>;
  /** Appointments MyChart linked to this one and offered to cancel too. Left booked. */
  linkedAppointments: Array<Record<string, unknown>>;
}

const APPOINTMENT_FIELDS = ['Csn', 'Date', 'Time', 'VisitTypeName', 'PrimaryProviderName'] as const;

function pickAppointment(a: CancelPageAppointment): Record<string, unknown> {
  return Object.fromEntries(APPOINTMENT_FIELDS.filter((k) => k in a).map((k) => [k, a[k]]));
}

/** The object the page passes to `new $$WP.Visits.CancelAppointmentDirectController(root, JSON.parse("…"))`. */
export function cancelPageData(html: string): CancelAppointmentPage | null {
  const m = /CancelAppointmentDirectController\(\s*\$afe\.select\([^)]*\),\s*JSON\.parse\(("(?:[^"\\]|\\.)*")\)/.exec(html);
  if (!m) return null;
  try {
    return rec<CancelAppointmentPage>(JSON.parse(JSON.parse(m[1]!) as string));
  } catch {
    return null;
  }
}

/** The `^`-joined Dats the page's controller posts: every required appointment, component visits expanded. */
export function cancelDatList(page: CancelAppointmentPage): string {
  if (page.EdDat) return page.EdDat;
  return list(page.AppointmentsToBeCanceled)
    .map((a) => rec<CancelPageAppointment>(a))
    .flatMap((a) => (a.HasComponentVisits ? list(a.ComponentVisits).map((c) => rec<{ Dat?: string }>(c).Dat ?? '') : [a.Dat ?? '']))
    .join('^');
}

function phoneHint(phone: string | null | undefined): string {
  const digits = (phone ?? '').replace(/[‪‬]/g, '').trim();
  return digits ? ` Call the clinic at ${digits}.` : ' Call the clinic.';
}

/**
 * Cancel one upcoming appointment. Opens its cancel page, checks MyChart
 * offers a direct cancel, posts it, then reads Upcoming Visits back and
 * throws unless the appointment is gone from the list. Linked appointments
 * MyChart offers to cancel alongside are left booked and reported.
 */
export async function cancelAppointment(
  request: MyChartRequest,
  params: CancelAppointmentParams,
): Promise<{ raw: RawResponse; result: CancelledAppointment }> {
  const csn = params.csn.trim();
  const collector = new RawCollector(request);
  const pagePath = `/Visits/Cancel?csn=${encodeURIComponent(csn)}`;
  const page = await collector.send({ path: pagePath });
  const token = requireVerificationToken(page.text, pagePath);
  const data = cancelPageData(page.text);
  const appointments = list(data?.AppointmentsToBeCanceled).map((a) => rec<CancelPageAppointment>(a));

  if (data?.IsAlreadyCanceled === true) {
    throw new CodedError('MYCHART_NO_SCHEDULING_SELECTION', 'MyChart says that appointment is already cancelled. Nothing was changed.');
  }
  if (!data || data.Error?.Message || appointments.length === 0 || appointments.some((a) => a.CanDirectlyCancel !== true)) {
    const said = data?.Error?.Message ? ` MyChart said: "${data.Error.Message}".` : '';
    throw new CodedError(
      'MYCHART_NO_SCHEDULING_SELECTION',
      'MyChart does not offer to cancel that appointment online (check CanDirectlyCancel on the visit in get_upcoming_visits).' +
        `${said}${phoneHint(data?.DepartmentPhone)} Nothing was changed.`,
    );
  }

  const reasons = list(data.CancelReasons).map((r) => rec<{ Value?: string; TitleUtf8?: string }>(r));
  const reason = params.reason?.trim() || undefined;
  if ((data.CancelReasonRequired === true && !reason) || (reason && !reasons.some((r) => r.Value === reason))) {
    const offered = reasons.map((r) => `${r.Value} (${r.TitleUtf8 ?? 'untitled'})`).join(', ') || 'none';
    throw new CodedError(
      'MYCHART_SCHEDULING_DETAILS_REQUIRED',
      `${reason ? 'That is not a cancel reason this MyChart lists.' : 'This MyChart requires a cancel reason.'} Pass reason: one of ${offered}. Nothing was changed.`,
    );
  }
  const comments = params.comments?.trim() ?? '';
  if (comments && data.AllowComments === false) {
    throw new CodedError('MYCHART_SCHEDULING_DETAILS_REQUIRED', 'This MyChart takes no comments on a cancellation; leave comments out. Nothing was changed.');
  }
  if (comments.length > MAX_CANCEL_COMMENTS) {
    throw new CodedError(
      'MYCHART_SCHEDULING_DETAILS_REQUIRED',
      `comments is ${comments.length} characters and MyChart takes at most ${MAX_CANCEL_COMMENTS}. Nothing was changed.`,
    );
  }

  // jQuery's $.ajax, as the page sends it: an undefined reason drops out of the JSON.
  const { body } = await collector.send({
    path: '/Visits/Cancel/CancelAppointmentDirect',
    method: 'POST',
    headers: { 'Content-Type': 'application/json', __RequestVerificationToken: token, 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ datList: cancelDatList(data), reason, comments }),
  });
  const answer = rec<CancelAppointmentDirectResult>(body);
  if (answer.Success !== true) {
    throw new CodedError(
      'MYCHART_SCHEDULING_REFUSED',
      `MyChart did not cancel the appointment.${phoneHint(answer.DepartmentPhone ?? data.DepartmentPhone)} Treat it as still booked.`,
    );
  }

  const upcoming = rec(bodyOf(await fetchUpcomingVisitsRaw(request), 'LoadUpcoming'));
  const stillListed = ['InProgressVisits', 'NextNDaysVisits', 'LaterVisitsList']
    .flatMap((k) => list(upcoming[k]).map((v) => rec(v)))
    .some((v) => v.Csn === csn && v.IsCanceled !== true);
  if (stillListed) {
    throw new CodedError(
      'MYCHART_WRITE_NOT_CONFIRMED',
      'MyChart answered the cancellation with a success and still lists the appointment in Upcoming Visits. ' +
        'Treat it as NOT cancelled; check MyChart or call the clinic.',
    );
  }

  return {
    raw: collector.toRaw(),
    result: {
      csn,
      cancelled: appointments.map(pickAppointment),
      linkedAppointments: list(data.LinkedAppointments).map((a) => pickAppointment(rec<CancelPageAppointment>(a))),
    },
  };
}
