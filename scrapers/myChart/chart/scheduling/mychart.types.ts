// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The post-login scheduling responses, as captured from a live instance
 * (November 2025 release). Only the fields this package reads or surfaces are
 * typed; every one is optional, because the prelogin mirror of these routes
 * already showed additive drift between releases.
 */

export interface SchedulingProvider {
  ID?: string;
  Name?: string;
  Specialties?: Array<{ Title?: string }> | null;
}

export interface SchedulingDepartment {
  ID?: string;
  Name?: string;
  Address?: string[] | null;
  PhoneNumber?: string | null;
}

export interface SchedulingPair {
  ProviderId?: string;
  DepartmentId?: string;
  IsTeamMember?: boolean;
}

export interface SchedulingReasonForVisit {
  Id?: string;
  CategoryValue?: string;
  /** Null on the reschedule workflow's one reason, whose `Id` is the visit type's. */
  Title?: string | null;
  CanDirectSchedule?: boolean;
  AllowProviderSelect?: boolean;
  DefaultVisitTypeId?: string;
  /** `"<ProviderId>^<DepartmentId>"` for every pair this reason books directly. */
  DirectProviderDepartmentPairIDs?: string[] | null;
}

export interface SchedulingVisitType {
  ID?: string;
  DisplayName?: string;
  DefaultTelehealthMode?: number | null;
  DecisionTreeId?: string | null;
}

export interface GetSchedulingWorkflowData {
  WorkflowSettings?: {
    /** 0 on the booking workflow's data, 6 on the reschedule workflow's. */
    WorkflowType?: number;
    IsReservationAllowed?: boolean;
    ShowInsuranceVerificationStep?: boolean;
    RequireRescheduleReason?: boolean;
    RescheduleReasons?: Array<{ Value?: string; Title?: string }> | null;
    MaxCommentsLength?: number;
  } | null;
  Providers?: SchedulingProvider[] | null;
  Departments?: SchedulingDepartment[] | null;
  ProviderDepartmentPairs?: SchedulingPair[] | null;
  ReasonsForVisit?: SchedulingReasonForVisit[] | null;
  VisitTypes?: SchedulingVisitType[] | null;
  OriginalAppointmentInfo?: {
    Dat?: string | null;
    SingleReasonForVisitId?: string | null;
  } | null;
  LoadError?: unknown;
}

/** One open slot. Echoed back to MyChart field-for-field when it is reserved and booked. */
export interface SchedulingSlot {
  ProviderId?: string;
  SlotProviderIds?: string[] | null;
  DepartmentId?: string;
  VisitTypeId?: string;
  Dte?: number;
  DisplayDateTimeUtc?: string;
  DateTime?: string;
  InternalStartTime?: number;
  StartTime?: number;
  ArrivalTime?: number;
  ArrivalDteUtc?: number;
  ArrivalTimeUtc?: number;
  LengthInMinutes?: number;
  PrimaryProvLengthInMin?: number;
  TimeString?: string;
  DateString?: string;
  TimeZoneMarker?: string;
  IsApptSrchHeld?: boolean;
  VisitIndex?: number;
  IsPreselected?: boolean;
  ClientDatabaseMinuteOffset?: number;
  IsRequest?: boolean;
  TelehealthMode?: number;
  ReservationKey?: string | null;
  ReservationExpirationTimeString?: string | null;
}

export interface GetSlots {
  Solutions?: Array<{ Slots?: SchedulingSlot[] | null }> | null;
  ContinueInfo?: {
    State?: number;
    SearchRangeStartDte?: number;
    SearchRangeEndDte?: number;
    NextProviderIndex?: string;
    IsStopSearch?: boolean;
  } | null;
  ErrorCode?: number | string | null;
}

/** `Error` on the reserve, review and schedule answers. Present, and empty, on success too. */
export interface SchedulingError {
  ErrorCode?: string;
  PatientFriendlyErrorMessage?: string[] | null;
}

export interface ReserveAppointment {
  IsSuccess?: boolean;
  Error?: SchedulingError | null;
  Reservations?: Array<{ ReservationKey?: string; ReservationExpirationTimeString?: string }> | null;
}

/** `ReviewAppointment` and `ScheduleAppointment` answer in this one shape. */
export interface ScheduleResult {
  Success?: boolean;
  Error?: SchedulingError | null;
  Appointments?: Array<{ CSN?: string; DisplayName?: string; ArrivalTimeString?: string }> | null;
  CommentsSettings?: { AreCommentsAllowed?: boolean; AreCommentsRequired?: boolean; MaxCommentsLength?: number } | null;
}

export interface DecisionTreeNextStep {
  NextInputNode?: { Question?: unknown; Questionnaire?: unknown } | null;
  TraversalInfo?: { TreeID?: string; TreeAnswerID?: string | null; IsTraversalComplete?: boolean } | null;
}

export interface EvaluateQuestionnaireAnswers {
  StopScheduling?: boolean;
  Instructions?: string | null;
}
