# `scheduling`

Self-scheduling after sign-in: who the patient can book online, the open times, booking one, and
moving an existing appointment to another — MyChart's "Schedule an Appointment" activity, in the
existing-provider and reschedule workflows.

| | |
| --- | --- |
| **Capabilities** | `get_scheduling_options` (read) · `get_appointment_slots` (read) · `schedule_appointment` (write) · `reschedule_appointment` (write) |
| **Source** | [`scheduling.ts`](scheduling.ts) · [`scheduling.processor.ts`](scheduling.processor.ts) · [`mychart.types.ts`](mychart.types.ts) |
| **Activity** | legacy `/Scheduling`, and `/Scheduling?workflow=reschedule&csn=<Csn>` from a visit's Reschedule link |
| **Verified** | One production instance, December 2026: options, slot search, a booking and two reschedules, all read back from Upcoming Visits. Unverified anywhere else |

## Endpoints

The logged-in half of the API [`prelogin/`](../../prelogin/) reads anonymously: Epic's client
prefixes the same action names with `Scheduling/Anonymous/` for a guest. Every POST is form-encoded
the way `$$WPUtil.postify` does it (dots for nesting, brackets only for array indices — the
prelogin package's `encodeForm`) and carries the page's `__RequestVerificationToken` header.
`nonce` is sent empty; the server does not check it.

| Request | Body | Purpose |
| --- | --- | --- |
| `GET /Scheduling` (reschedule: `?workflow=reschedule&csn=…`) | — | antiforgery token |
| `POST /Scheduling/GetSchedulingWorkflowData` | `nonce`; reschedule adds `schedulingParameters.workflow=reschedule`, `schedulingParameters.csn` | providers, departments, pairs, every reason for visit and visit type, `WorkflowSettings`, `OriginalAppointmentInfo` |
| `POST /DecisionTrees/DecisionTree/NextStep` | `traversalInfo` (`TreeID`, `SourceWorkflow: 5`, `RestartTree: true`, `AdditionalContext`) | the visit type's tree, when it has a `DecisionTreeId` |
| `POST /Scheduling/EvaluateQuestionnaireAnswers` | `workflow`, `schedulingOverridesString` (JSON: `LqfIds`, `HqaIds`, `OriginalPrcId`, `OriginalRfv`, `OriginalRfvLine`) | `StopScheduling` and the clinic's `Instructions` |
| `POST /Scheduling/GetSlots` | `workflow`, `appointmentBuilder`, `startDte`, `useSchedulingPreferences=false`, `continueInfo` after the first page | one window of open slots |
| `POST /Scheduling/ReserveAppointment` | `appointmentBuilder` (one pair, the `Slot`), `workflow`, `clientTimeZoneOffset` | a `ReservationKey` holding the slot |
| `POST /Scheduling/ReviewAppointment` | `workflow`, `appointmentBuilder` (the slot with its key; insurance fields where asked), `nonce` | MyChart's check, and `CommentsSettings` |
| `POST /Scheduling/ScheduleAppointment` | the review body plus `SchedulingComments` (and `RescheduleReason`) | the booking; `Appointments[0].CSN` |
| `POST /Visits/VisitsList/LoadUpcoming` | — | the receipt (via [`visits/`](../visits/)) |

`workflow.Type` is Epic's workflow enum: 1 (existing provider) for a booking, 6 (reschedule) for a
move. A reschedule also sends `workflow.RescheduleDat` and
`workflow.SchedulingControllerParams.{workflow, csn}`, and `RescheduleDat` on the appointment —
`OriginalAppointmentInfo.Dat` from the workflow data.

The page also calls `Scheduling/EvaluatePatientLocationRule` (answered
`{CanSkipLicensureCheckForApptIndex: null}`; the builder's `CanSkipLicensureCheck: true` stands in)
and, on leaving, beacons `DeleteReservationFromSlot`. Neither is sent here: an unbooked hold lapses
on its own.

## Behaviours that bite

- **A provider is bookable for a reason only through the pairs.** The workflow data lists every
  reason for visit the organization has (32 on the instance captured); a provider can be booked
  for the few that are `CanDirectSchedule` and whose `DirectProviderDepartmentPairIDs`
  (`"provider^department"`) name one of that provider's pairs. `bookableReasons` does that join,
  and the processor reports only those.
- **The decision tree runs before every search.** On the instance captured it completes on the
  first step with no question — it only routes — and `TreeAnswerID` goes to `GetSlots` as
  `PatientAnswerIds`, the tree id as `LqfIds`. A tree that asks something is refused with
  `MYCHART_SCHEDULING_QUESTIONS_REQUIRED`: these are clinical screening questions, and nothing here
  answers one for a patient.
- **`GetSlots` pages by weekly window, not by provider.** Each call answers the first 7-day window
  that has openings on or after where it starts, one slot per `Solution`. Its `ContinueInfo` names
  the window it just answered (`SearchRangeStartDte`..`SearchRangeEndDte`, `NextProviderIndex: ''`);
  echoed back, the next call starts after it. Searched from a date with nothing open for weeks,
  the first page jumps straight to the first opening. The end of the search (past
  `WorkflowSettings.ToDaysOffset`, 180 days) was never reached live; `searchSlots` stops on
  `IsStopSearch` or a cursor that stops moving, as the anonymous search does.
- **A slot's `DateTime` is the instant; its `DisplayDateTimeUtc` is the handle.**
  `DateTime` is `/Date(ms)/` in UTC and equals the booked visit's `Instant` in Upcoming Visits,
  which is how the receipt is matched. `TimeZoneOffsetInMinutes` is the zone's *standard* offset
  (300 for Eastern) in summer too — do not compute with it.
- **The slot is re-found, never trusted.** `schedule_appointment` takes `DisplayDateTimeUtc` and
  searches again from the day before it (a UTC date can be a day off the clinic's), then sends the
  slot back as `Slot.toRawRequestObject` does (`slotRequestObject`): those fields, in that order,
  false flags as null.
- **The error block is filled in on success.** Every reserve, review and schedule answer carries
  `Error.PatientFriendlyErrorMessage` — a generic "we weren't able to schedule that" — whether or
  not it worked. Only `IsSuccess` (reserve) and `Success` (review, schedule) decide; the message is
  quoted only when they are false.
- **Comments are required, and checked after the hold.** `ReviewAppointment` answers
  `CommentsSettings: {AreCommentsRequired: true, MaxCommentsLength: 500}` on the instance captured.
  A missing or long `comments` is refused with `MYCHART_SCHEDULING_DETAILS_REQUIRED` before
  `ScheduleAppointment`, and the message says when the hold lapses
  (`ReservationExpirationTimeString`, about ten minutes out).
- **Insurance defaults to the coverage on file.** Where `WorkflowSettings.ShowInsuranceVerificationStep`
  is true, the review and booking send `UseInsuranceForVisit=1` and
  `CompletedInsuranceVerificationStep=true` — the page's own defaults. The reschedule workflow does
  not show the step.
- **A reschedule is one synthetic reason.** The reschedule workflow data offers only the original
  provider and department, `SingleReasonForVisitId` empty, and one reason for visit whose `Id` is the
  visit type's own `ID`, with no `Title` and no `CategoryValue`; that visit type has no
  `DecisionTreeId`. `RequireRescheduleReason` was false; where it is true the call refuses until a
  `reschedule_reason` from `WorkflowSettings.RescheduleReasons` is given.
- **A reschedule mints a new CSN.** `ScheduleAppointment` answers the new appointment's CSN and the
  old one leaves Upcoming Visits in the same step. `originalStillListed` reports whether it did.
- **The receipt is Upcoming Visits.** A `Success: true` is not proof: the booking is the visit
  `LoadUpcoming` lists at the slot's instant with the provider's name. None there →
  `MYCHART_WRITE_NOT_CONFIRMED`.
- **Only `CanReschedule` visits can move.** `get_upcoming_visits` passes the flag through; a visit
  without it opens no reschedule workflow (`OriginalAppointmentInfo.Dat` comes back empty →
  `MYCHART_NO_SCHEDULING_SELECTION`).

## Field contract

`schedule_appointment` and `reschedule_appointment` are writes: they return the `ScheduledAppointment`
object below in every mode.

### `get_scheduling_options`

| Field | What it is | Standard / JSON | Concise | Reasoning |
| --- | --- | :-: | :-: | --- |
| `providers[].ID`, `.Name` | The provider | ✓ | ✓ | `ID` is what `get_appointment_slots` takes. |
| `providers[].Specialties` | Specialty titles | ✓ | — | Detail. |
| `providers[].departments` | Derived: departments the bookable reasons cover — `ID`, `Name`, `Address`, `PhoneNumber` | ✓ | names | Where the visit would be. |
| `providers[].reasonsForVisit` | Derived: `Id`, `Title`, `visitTypeName` for each bookable reason | ✓ | `Id`, `Title` | `Id` is what `get_appointment_slots` takes. |
| everything else in the workflow data | settings, telehealth data, unbookable reasons | — | — | Raw only. |

### `get_appointment_slots`

| Field | What it is | Standard / JSON | Concise | Reasoning |
| --- | --- | :-: | :-: | --- |
| `provider`, `reasonForVisit` | What was searched, read off the first `GetSlots` request | ✓ | names | Context for the list. |
| `slots[].DisplayDateTimeUtc` | Slot start, UTC | ✓ | ✓ | The handle `schedule_appointment` takes. |
| `slots[].DateString`, `.TimeString`, `.TimeZoneMarker` | The clinic's rendering | ✓ | date, time | What to read to the patient. |
| `slots[].LengthInMinutes`, `.TelehealthMode` | Length; 1 in person, 2 video | ✓ | — | Detail. |
| `slots[].ProviderId`, `.DepartmentId`, `.VisitTypeId`, `departmentName` | Where and what | ✓ | department | `DepartmentId` disambiguates a provider at two locations. |
| the rest of each slot (`Dte`, UTC parts, reservation fields) | Epic's internals | — | — | Raw only. |

### `ScheduledAppointment`

`rescheduled`, `csn`, `visitTypeName`, `providerName`, `departmentName`, the slot's
`DisplayDateTimeUtc` / `DateString` / `TimeString` / `TimeZoneMarker` / `LengthInMinutes`,
`upcomingVisit` (the receipt row, cut to `Csn`, `PrimaryDate`, `Date`, `Time`, `ArrivalTime`,
`VisitTypeName`, `PrimaryProviderName`, `DurationInMinutes`, `CanReschedule`, `CanDirectlyCancel`),
and on a reschedule `originalStillListed`.

## Error codes

| Code | When |
| --- | --- |
| `MYCHART_NO_SCHEDULING_SELECTION` | Provider or reason missing, ambiguous or not bookable; the visit cannot be rescheduled online; `slot_start_utc` is not a time |
| `MYCHART_SCHEDULING_QUESTIONS_REQUIRED` | The visit type's decision tree asks a question |
| `MYCHART_SCHEDULING_REFUSED` | `StopScheduling`, or review / schedule answered `Success: false` |
| `MYCHART_SLOT_UNAVAILABLE` | The slot is not in a fresh search, or MyChart would not hold it |
| `MYCHART_SCHEDULING_DETAILS_REQUIRED` | Comments or a reschedule reason the instance requires are missing or too long |
| `MYCHART_WRITE_NOT_CONFIRMED` | Booked per MyChart, but not in Upcoming Visits |

## Not implemented

- **Cancelling.** The Visits page cancels at `/app/visits/cancel?csn=` (`CanDirectlyCancel`); not
  built.
- **The new-provider, ticket, request and on-demand workflows** (types 2, 4, 5, 8). Only types 1
  and 6 were captured signed in.
- **A tree that asks questions**, and a booking that needs a reschedule reason, were not met live;
  both refuse rather than guess.

## Tests

- [`__tests__/scheduling.unit.test.ts`](__tests__/scheduling.unit.test.ts) — the wire shape of
  every call and every refusal, on a routed mock transport.
- [`__tests__/scheduling.integration.test.ts`](__tests__/scheduling.integration.test.ts) — book and
  reschedule end to end against fake-mychart, Upcoming Visits as the receipt.
