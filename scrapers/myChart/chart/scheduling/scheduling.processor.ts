// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Scheduling processors. Field decisions: docs/processor-layer-proposal.md.
 *
 * `GetSchedulingWorkflowData` is one large object for every reason for visit
 * the organization has (32 on the instance captured); a provider is bookable
 * for the few whose `DirectProviderDepartmentPairIDs` name one of that
 * provider's pairs. The standard object does that join once — `departments`
 * and `reasonsForVisit` per provider are new names for derived lists — and
 * keeps MyChart's own names on everything inside them.
 */

import { bodyOf, findRequests, type RawResponse } from '../../core/rawResponse';
import type { Processor } from '../../processors/processor';
import { list, num, rec, strings, text, textOrNull } from '../../processors/read';
import type { GetSchedulingWorkflowData, SchedulingDepartment, SchedulingPair, SchedulingProvider, SchedulingReasonForVisit, SchedulingSlot, SchedulingVisitType } from './mychart.types';

export interface SchedulingDepartmentStandard {
  ID: string;
  Name: string | null;
  Address: string[];
  PhoneNumber: string | null;
}

export interface SchedulingProviderStandard {
  ID: string;
  Name: string | null;
  Specialties: string[];
  departments: SchedulingDepartmentStandard[];
  reasonsForVisit: Array<{ Id: string; Title: string | null; visitTypeName: string | null }>;
}

export interface SchedulingOptionsStandard {
  providers: SchedulingProviderStandard[];
}

export interface AppointmentSlotStandard {
  DisplayDateTimeUtc: string | null;
  DateString: string | null;
  TimeString: string | null;
  TimeZoneMarker: string | null;
  LengthInMinutes: number | null;
  ProviderId: string | null;
  DepartmentId: string | null;
  departmentName: string | null;
  VisitTypeId: string | null;
  /** 1 = in person, 2 = video, on every instance captured so far. */
  TelehealthMode: number | null;
}

export interface AppointmentSlotsStandard {
  provider: { ID: string | null; Name: string | null };
  reasonForVisit: { Id: string | null; Title: string | null };
  slots: AppointmentSlotStandard[];
}

function pairKey(pair: SchedulingPair): string {
  return `${pair.ProviderId ?? ''}^${pair.DepartmentId ?? ''}`;
}

/** The reasons a provider can be booked for directly, with the pairs each one covers. */
export function bookableReasons(
  data: GetSchedulingWorkflowData,
  providerId: string,
): Array<{ reason: SchedulingReasonForVisit; pairs: SchedulingPair[] }> {
  const providerPairs = list(data.ProviderDepartmentPairs)
    .map((p) => rec<SchedulingPair>(p))
    .filter((p) => p.ProviderId === providerId);
  const out: Array<{ reason: SchedulingReasonForVisit; pairs: SchedulingPair[] }> = [];
  for (const value of list(data.ReasonsForVisit)) {
    const reason = rec<SchedulingReasonForVisit>(value);
    if (reason.CanDirectSchedule !== true) continue;
    const covered = new Set(reason.DirectProviderDepartmentPairIDs ?? []);
    const pairs = providerPairs.filter((p) => covered.has(pairKey(p)));
    if (pairs.length > 0) out.push({ reason, pairs });
  }
  return out;
}

function departmentsById(data: GetSchedulingWorkflowData): Map<string, SchedulingDepartment> {
  const out = new Map<string, SchedulingDepartment>();
  for (const value of list(data.Departments)) {
    const d = rec<SchedulingDepartment>(value);
    if (d.ID) out.set(d.ID, d);
  }
  return out;
}

function workflowData(raw: RawResponse): GetSchedulingWorkflowData {
  return rec<GetSchedulingWorkflowData>(bodyOf(raw, 'GetSchedulingWorkflowData'));
}

export function schedulingProviders(data: GetSchedulingWorkflowData): SchedulingProviderStandard[] {
  const departments = departmentsById(data);
  const visitTypes = new Map(list(data.VisitTypes).map((v) => [text(rec(v).ID), rec<SchedulingVisitType>(v)] as const));
  return list(data.Providers).flatMap((value) => {
    const p = rec<SchedulingProvider>(value);
    if (!p.ID) return [];
    const reasons = bookableReasons(data, p.ID);
    const departmentIds = [...new Set(reasons.flatMap((r) => r.pairs.map((pair) => pair.DepartmentId ?? '')))].filter(Boolean);
    return [
      {
        ID: p.ID,
        Name: textOrNull(p.Name),
        Specialties: list(p.Specialties).map((s) => text(rec(s).Title)).filter(Boolean),
        departments: departmentIds.map((id) => {
          const d = departments.get(id);
          return { ID: id, Name: textOrNull(d?.Name), Address: strings(d?.Address), PhoneNumber: textOrNull(d?.PhoneNumber) };
        }),
        reasonsForVisit: reasons.map(({ reason }) => ({
          Id: text(reason.Id),
          Title: textOrNull(reason.Title),
          visitTypeName: textOrNull(visitTypes.get(text(reason.DefaultVisitTypeId))?.DisplayName),
        })),
      },
    ];
  });
}

export const schedulingOptionsProcessor: Processor<SchedulingOptionsStandard> = {
  standard(raw) {
    return { providers: schedulingProviders(workflowData(raw)) };
  },
  concise(standard) {
    return {
      providers: standard.providers.map((p) => ({
        ID: p.ID,
        Name: p.Name,
        departments: p.departments.map((d) => d.Name),
        reasonsForVisit: p.reasonsForVisit.map((r) => ({ Id: r.Id, Title: r.Title })),
      })),
    };
  },
};

/** One field of a recorded form body (the GetSlots request carries which provider and reason it searched). */
function formField(requestBody: unknown, name: string): string | null {
  return typeof requestBody === 'string' ? new URLSearchParams(requestBody).get(name) : null;
}

export const appointmentSlotsProcessor: Processor<AppointmentSlotsStandard> = {
  standard(raw) {
    const data = workflowData(raw);
    const departments = departmentsById(data);
    const searches = findRequests(raw, 'GetSlots');
    const first = searches[0]?.requestBody;
    const providerId = formField(first, 'appointmentBuilder.Appointments[0].ProviderDepartmentPairs[0].ProviderId');
    const reasonId = formField(first, 'appointmentBuilder.ReasonForVisitLine');
    const provider = list(data.Providers).map((p) => rec<SchedulingProvider>(p)).find((p) => p.ID === providerId);
    const reason = list(data.ReasonsForVisit).map((r) => rec(r)).find((r) => r.Id === reasonId);
    const slots = searches.flatMap((record) =>
      list(rec(record.body).Solutions).flatMap((s) =>
        list(rec(s).Slots).map((value) => {
          const slot = rec<SchedulingSlot>(value);
          return {
            DisplayDateTimeUtc: textOrNull(slot.DisplayDateTimeUtc),
            DateString: textOrNull(slot.DateString),
            TimeString: textOrNull(slot.TimeString),
            TimeZoneMarker: textOrNull(slot.TimeZoneMarker),
            LengthInMinutes: num(slot.LengthInMinutes),
            ProviderId: textOrNull(slot.ProviderId),
            DepartmentId: textOrNull(slot.DepartmentId),
            departmentName: textOrNull(departments.get(text(slot.DepartmentId))?.Name),
            VisitTypeId: textOrNull(slot.VisitTypeId),
            TelehealthMode: num(slot.TelehealthMode),
          };
        }),
      ),
    );
    return {
      provider: { ID: providerId, Name: textOrNull(provider?.Name) },
      reasonForVisit: { Id: reasonId, Title: textOrNull(reason?.Title) },
      slots,
    };
  },
  /** Date and time per slot, plus the id `schedule_appointment` takes. */
  concise(standard) {
    return {
      provider: standard.provider.Name,
      reasonForVisit: standard.reasonForVisit.Title,
      slots: standard.slots.map((s) => ({
        DisplayDateTimeUtc: s.DisplayDateTimeUtc,
        DateString: s.DateString,
        TimeString: s.TimeString,
        departmentName: s.departmentName,
      })),
    };
  },
};
