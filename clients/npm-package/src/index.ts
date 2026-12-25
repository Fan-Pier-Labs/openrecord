// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * mychart-cli — programmatic access to Epic MyChart patient portals.
 *
 * Two ways to use this package:
 *
 *   1. The high-level `MyChartClient` class. Owns the session, runs an
 *      auto-keepalive ping, and exposes one method per scraper. Most users
 *      should start here.
 *
 *   2. The raw scraper functions. Every scraper takes a `MyChartRequest` as
 *      its first argument and returns a typed Promise. Use these when the
 *      class wrapper doesn't fit your control flow.
 *
 * @see {@link MyChartClient} for the recommended ergonomic API.
 */

// ─── Core session ──────────────────────────────────────────────────────────
export {
  MyChartRequest,
  type MyChartRequestOptions,
} from '../../../scrapers/myChart/core/myChartRequest';
export type { RequestConfig } from '../../../scrapers/myChart/core/types';

// ─── Auth / login / 2FA / passkeys ─────────────────────────────────────────
export {
  myChartUserPassLogin,
  myChartPasskeyLogin,
  complete2faFlow,
  areCookiesValid,
  parse2faDeliveryMethods,
  type LoginResult,
  type TwoFaResult,
  type TwoFaDeliveryInfo,
} from '../../../scrapers/myChart/auth/login';

export {
  makeAuthenticatedRequest,
  renewMyChartSession,
  SessionExpiredError,
  type AuthenticatedRequestOptions,
} from '../../../scrapers/myChart/core/makeAuthenticatedRequest';
export {
  MyChartResponseError,
  type RawResponse,
  type RawRequestRecord,
} from '../../../scrapers/myChart/core/rawResponse';
export { DetailedError, CodedError, detailedMessage } from '../../../shared/detailedError';
export {
  MYCHART_ERROR_CODES,
  MyChartErrors,
  myChartErrorCode,
  type MyChartErrorCode,
} from '../../../shared/errorCodes';
export { setLogSink, resetLogSink, silenceLogger, type LogSink } from '../../../shared/logger';
export { setKeepAlive } from '../../../scrapers/myChart/core/sessionStore';
export { setTelemetry } from '../../../shared/telemetry';
export { MissingVerificationTokenError } from '../../../scrapers/myChart/core/util';
export {
  machineLogin,
  humanLogin,
  wireSilentReauthentication,
  type StoredLoginParams,
  type MachineLoginOutcome,
  type HumanLoginOutcome,
  type ActivePatient,
} from '../../../scrapers/myChart/auth/loginModes';

export { generateTotpCode, parseTotpUri } from '../../../scrapers/myChart/auth/totp';
export {
  setupTotp,
  disableTotp,
  type SetupTotpResult,
} from '../../../scrapers/myChart/auth/setupTotp';
export {
  setupPasskey,
  listPasskeys,
  deletePasskey,
  renamePasskey,
  passkeyRawId,
  PASSKEY_NAME_MAX_LENGTH,
} from '../../../scrapers/myChart/auth/setupPasskey';
export {
  serializeCredential,
  deserializeCredential,
  type PasskeyCredential,
} from '../../../scrapers/myChart/auth/softwareAuthenticator';

// ─── Profile ──────────────────────────────────────────────────────────────
export {
  getMyChartProfile,
  getProfile,
  fetchProfileRaw,
  profileProcessor,
  processProfile,
  getEmail,
  type ProfileData,
  type ProfileStandard,
  type AddressStandard,
  type TemporaryAddressStandard,
} from '../../../scrapers/myChart/chart/profile/profile';
export {
  discoverProxyTargets,
  ProxyDiscoveryFailedError,
  switchProxyTarget,
  verifyActiveProxyTarget,
  checkProxyContext,
  isOnAccountHolder,
  ensureAccountOwnerIsSelected,
  compareProfileNames,
  type ProxyTarget,
  type ProxyContextCheck,
} from '../../../scrapers/myChart/proxy/proxyContext';

// ─── Health summary / vitals ──────────────────────────────────────────────
export {
  getHealthSummary,
  fetchHealthSummaryRaw,
  healthSummaryProcessor,
  processHealthSummary,
  type HealthSummaryStandard,
  type MeasurementStandard,
  type VisitPointerStandard,
} from '../../../scrapers/myChart/chart/healthSummary/healthSummary';
export {
  getVitals,
  fetchVitalsRaw,
  vitalsProcessor,
  processVitals,
  type VitalsStandard,
  type UnloadedFlowsheetStandard,
  type TruncatedFlowsheetStandard,
  type FlowsheetStandard,
  type VitalReadingStandard,
  type FlowsheetRowStandard,
  type FlowsheetRowGroupStandard,
} from '../../../scrapers/myChart/chart/vitals/vitals';

// ─── Medications ──────────────────────────────────────────────────────────
export {
  getMedications,
  fetchMedicationsRaw,
  medicationsProcessor,
  processMedications,
  type MedicationsStandard,
  type PrescriptionStandard,
  type RefillDetailsStandard,
  type OwningPharmacyStandard,
  type PrescriptionListStandard,
  type LastDispenseStandard,
  type CostDetailsStandard,
} from '../../../scrapers/myChart/chart/medications/medications';
// ─── Allergies / health issues / history / immunizations ──────────────────
export {
  getAllergies,
  fetchAllergiesRaw,
  allergiesProcessor,
  processAllergies,
  type AllergiesStandard,
} from '../../../scrapers/myChart/chart/allergies/allergies';
export {
  getHealthIssues,
  fetchHealthIssuesRaw,
  healthIssuesProcessor,
  processHealthIssues,
  type HealthIssuesStandard,
  type HealthIssueStandard,
} from '../../../scrapers/myChart/chart/healthIssues/healthIssues';
export {
  getMedicalHistory,
  fetchMedicalHistoryRaw,
  medicalHistoryProcessor,
  processMedicalHistory,
  type MedicalHistoryStandard,
  type DiagnosisStandard,
  type SurgeryStandard,
  type FamilyMemberStandard,
} from '../../../scrapers/myChart/chart/medicalHistory/medicalHistory';
export {
  getImmunizations,
  fetchImmunizationsRaw,
  immunizationsProcessor,
  processImmunizations,
  type ImmunizationsStandard,
  type ImmunizationStandard,
} from '../../../scrapers/myChart/chart/immunizations/immunizations';

// ─── Labs / imaging ───────────────────────────────────────────────────────
export {
  listLabResults,
  getImagingResults,
  fetchLabResultsRaw,
  fetchImagingResultsRaw,
  labResultsProcessor,
  processLabResults,
  imagingResultsProcessor,
  processImagingResults,
  type LabResultsStandard,
  type LabOrderStandard,
  type ImagingResultsStandard,
  type ImagingOrderStandard,
  type LabResultStandard,
  type ReferenceRangeStandard,
  type SignedTextStandard,
  type StudyResultStandard,
  type ResultingLabStandard,
  type OrderMetadataStandard,
  type ProviderCommentStandard,
  type ImageStudyStandard,
  type ScanStandard,
  type HistoricalPointStandard,
  type HistoricalComponentStandard,
} from '../../../scrapers/myChart/chart/labs/labResults';
// The raw (pre-processor) shapes behind those calls, for callers driving the
// raw scrapers or matching on portal fields the standard object renames.
export type {
  TestResultList,
  TestResultDetails,
  GetMultipleHistoricalResultComponents,
  ReferenceRange,
} from '../../../scrapers/myChart/chart/labs/mychart.types';
export type { VisitsLoadPast } from '../../../scrapers/myChart/chart/visits/mychart.types';
export type {
  GetConversationList,
  GetConversationDetails,
  GetConversationMessages,
} from '../../../scrapers/myChart/chart/messages/mychart.types';
export {
  downloadImagingStudyDirect,
  type DirectDownloadResult,
  type DirectDownloadedImage,
  type DirectDownloadOptions,
  type SeriesInfo,
} from '../../../scrapers/myChart/eunity/imagingDirectDownload';
// Which viewer an organization runs, and the terminal "we don't speak it"
// answer. Branch on `DirectDownloadResult.unsupportedViewer` to fall back to
// the study's own viewer link instead of retrying.
export {
  detectImagingViewerVendor,
  describeImagingViewerVendor,
  SUPPORTED_IMAGING_VIEWER_VENDOR,
  type ImagingViewerVendor,
  type UnsupportedImagingViewer,
} from '../../../scrapers/myChart/eunity/imagingViewerVendor';

// ─── CLO image conversion ────────────────────────────────────────────────
// Two steps, deliberately not one: decode the raw CLO bytes from
// `downloadImagingStudyDirect` into a Bitmap, then hand that Bitmap to the
// exporter for the format you want. The intermediate is the point — it is where
// you apply your own VOI LUT / windowing, and it is what keeps the format
// choice at the call site instead of inferred from a filename.
export {
  convertCloToBitmap,
  convertCloToBitmap16,
  parseWrapper,
  applyVoiLut,
  to8bit,
  to16bit,
  type Bitmap,
  type Bitmap16,
  type CloMetadata,
} from '../../../scrapers/myChart/clo-image-parser/clo_to_bitmap';

export {
  convertBitmap16ToJpg,
  convertBitmapToJpg,
  type JpgOptions,
} from '../../../scrapers/myChart/clo-image-parser/exporters/to_jpg';
export {
  convertBitmapToJpgPureJs,
  convertCloToJpgPureJs,
  grayscaleToRgba,
  type PureJsJpeg,
} from '../../../scrapers/myChart/clo-image-parser/exporters/to_jpg_purejs';
export {
  convertBitmap16ToWebp,
  convertBitmapToWebp,
} from '../../../scrapers/myChart/clo-image-parser/exporters/to_webp';
export {
  convertBitmap16ToPng,
  type PngOptions,
} from '../../../scrapers/myChart/clo-image-parser/exporters/to_png';
export {
  convertBitmap16ToAvif,
  type AvifOptions,
} from '../../../scrapers/myChart/clo-image-parser/exporters/to_avif';
export {
  convertBitmap16ToTiff,
  type TiffOptions,
} from '../../../scrapers/myChart/clo-image-parser/exporters/to_tiff';

// ─── Visits ───────────────────────────────────────────────────────────────
export {
  upcomingVisits,
  pastVisits,
  fetchUpcomingVisitsRaw,
  fetchPastVisitsRaw,
  upcomingVisitsProcessor,
  processUpcomingVisits,
  pastVisitsProcessor,
  processPastVisits,
  visitStandard,
  visitInstantMs,
  type UpcomingVisitsStandard,
  type PastVisitsStandard,
  type PastVisitsOptions,
  type PastVisitRaw,
  type VisitStandard,
  type VisitStatus,
  type VisitConcise,
  type VisitBucket,
  type UpcomingVisitStandard,
  type VisitDiagnosisStandard,
  type VisitProcedureStandard,
  type VisitProviderStandard,
  type VisitDepartmentStandard,
  type VisitPreadmissionLocationStandard,
} from '../../../scrapers/myChart/chart/visits/visits';

// ─── Messages ─────────────────────────────────────────────────────────────
export {
  listConversations,
  fetchConversationsRaw,
  conversationsProcessor,
  processConversations,
  type ConversationsStandard,
  type ConversationsOptions,
  type ConversationStandard,
  type MessageStandard,
  type MessageConcise,
  type MessageAttachmentStandard,
  type MessageAttachmentConcise,
  type MessageDirectory,
} from '../../../scrapers/myChart/chart/messages/conversations';
export {
  getConversationMessages,
  fetchConversationThreadRaw,
  conversationThreadProcessor,
  processConversationThread,
  type ConversationThreadStandard,
  type ConversationThreadConcise,
} from '../../../scrapers/myChart/chart/messages/messageThreads';
export { downloadMessageAttachment } from '../../../scrapers/myChart/chart/messages/messageAttachment';
export {
  sendNewMessage,
  getMessageRecipients,
  getMessageTopics,
  getVerificationToken,
  type MessageRecipient,
  type MessageTopic,
  type SendNewMessageParams,
  type SendNewMessageResult,
} from '../../../scrapers/myChart/chart/messages/sendMessage';
export {
  fetchMessageRecipientsRaw,
  fetchMessageTopicsRaw,
  listMessageRecipients,
  listMessageTopics,
  messageRecipientsProcessor,
  processMessageRecipients,
  messageTopicsProcessor,
  processMessageTopics,
  type MessageRecipientsStandard,
  type MessageTopicsStandard,
  type MessageRecipientStandard,
  type MessageTopicStandard,
} from '../../../scrapers/myChart/chart/messages/recipients';
export {
  sendReply,
  type SendReplyParams,
  type SendReplyResult,
} from '../../../scrapers/myChart/chart/messages/sendReply';
export {
  deleteMessage,
  type DeleteMessageResult,
} from '../../../scrapers/myChart/chart/messages/deleteMessage';

// ─── Bills ────────────────────────────────────────────────────────────────
export {
  getBillingHistory,
  fetchBillingRaw,
  billingProcessor,
  processBilling,
  downloadBillingStatement,
  type BillingStatementPdf,
  type BillingStandard,
  type BillingAccountStandard,
  type BillingVisitStandard,
  type BillingUnloadedVisitStandard,
  type BillingUnloadedReason,
  type BillingVisitCategory,
  type BillingStatementStandard,
  type BillingPaymentStandard,
  type BillingProcedureStandard,
  type BillingProcedureGroupStandard,
  type BillingCoverageInfoStandard,
} from '../../../scrapers/myChart/chart/bills/bills';

// ─── Care coordination ───────────────────────────────────────────────────
export {
  getCareTeam,
  fetchCareTeamRaw,
  careTeamProcessor,
  processCareTeam,
  type CareTeamStandard,
  type CareTeamProviderStandard,
} from '../../../scrapers/myChart/chart/careTeam/careTeam';
export {
  getProviderDetails,
  fetchProviderDetailsRaw,
  providerDetailsProcessor,
  processProviderDetails,
  type ProviderDetailsStandard,
} from '../../../scrapers/myChart/chart/providerDetails/providerDetails';
export { fetchProviderPhoto, PHOTO_MAX_BYTES } from '../../../scrapers/myChart/chart/providerDetails/providerPhoto';
export {
  getReferrals,
  fetchReferralsRaw,
  referralsProcessor,
  processReferrals,
  type ReferralsStandard,
  type ReferralStandard,
} from '../../../scrapers/myChart/chart/referrals/referrals';
export {
  getInsurance,
  fetchInsuranceRaw,
  insuranceProcessor,
  processInsurance,
  type InsuranceStandard,
  type InsuranceCoverageStandard,
  type CoverageBucket,
} from '../../../scrapers/myChart/chart/insurance/insurance';
export {
  getInsuranceBenefits,
  fetchInsuranceBenefitsRaw,
  insuranceBenefitsProcessor,
  processInsuranceBenefits,
  type InsuranceBenefitsStandard,
  type InsuranceBenefitsAccountStandard,
  type BenefitLimitStandard,
  type BenefitBucketStandard,
} from '../../../scrapers/myChart/chart/insuranceBenefits/insuranceBenefits';
export {
  getInsurancePayers,
  fetchInsurancePayersRaw,
  insurancePayersProcessor,
  processInsurancePayers,
  type InsurancePayersStandard,
  type InsurancePayerStandard,
} from '../../../scrapers/myChart/chart/insurancePayers/insurancePayers';
export {
  getDocuments,
  fetchDocumentsRaw,
  documentsProcessor,
  processDocuments,
  type DocumentsStandard,
  type DocumentStandard,
} from '../../../scrapers/myChart/chart/documents/documents';
export { downloadDocument, type DocumentFile } from '../../../scrapers/myChart/chart/documents/documentDownload';
export {
  getGoals,
  fetchGoalsRaw,
  goalsProcessor,
  processGoals,
  type GoalsStandard,
  type GoalSource,
} from '../../../scrapers/myChart/chart/goals/goals';
export {
  getCareJourneys,
  fetchCareJourneysRaw,
  careJourneysProcessor,
  processCareJourneys,
  type CareJourneysStandard,
} from '../../../scrapers/myChart/chart/careJourneys/careJourneys';
export {
  getUpcomingOrders,
  fetchUpcomingOrdersRaw,
  upcomingOrdersProcessor,
  processUpcomingOrders,
  type UpcomingOrdersStandard,
  type UpcomingOrderStandard,
} from '../../../scrapers/myChart/chart/upcomingOrders/upcomingOrders';
export {
  getPreventiveCare,
  fetchPreventiveCareRaw,
  preventiveCareProcessor,
  processPreventiveCare,
  type PreventiveCareStandard,
  type PreventiveCareItemStandard,
  type PreventiveCareStatus,
} from '../../../scrapers/myChart/chart/preventiveCare/preventiveCare';
export {
  getEducationMaterials,
  fetchEducationMaterialsRaw,
  educationMaterialsProcessor,
  processEducationMaterials,
  type EducationMaterialsStandard,
  type EducationMaterialStandard,
} from '../../../scrapers/myChart/chart/educationMaterials/educationMaterials';
export {
  getQuestionnaires,
  fetchQuestionnairesRaw,
  questionnairesProcessor,
  processQuestionnaires,
  type QuestionnairesStandard,
  type QuestionnaireStandard,
  type AssignedQuestionnaireStandard,
  type OptionalQuestionnaireStandard,
  type QuestionnaireContextListStandard,
} from '../../../scrapers/myChart/chart/questionnaires/questionnaires';
export {
  getActivityFeed,
  fetchActivityFeedRaw,
  activityFeedProcessor,
  processActivityFeed,
  type ActivityFeedStandard,
  type FeedItemStandard,
  type FeedViewModelStandard,
} from '../../../scrapers/myChart/chart/activityFeed/activityFeed';
export {
  getLetters,
  getLetterDetails,
  fetchLettersRaw,
  fetchLetterDetailsRaw,
  lettersProcessor,
  processLetters,
  letterDetailsProcessor,
  processLetterDetails,
  type LettersStandard,
  type LetterStandard,
  type LetterDetailsStandard,
} from '../../../scrapers/myChart/chart/letters/letters';

// ─── Emergency contacts ──────────────────────────────────────────────────
export {
  getEmergencyContacts,
  fetchEmergencyContactsRaw,
  emergencyContactsProcessor,
  processEmergencyContacts,
  addEmergencyContact,
  updateEmergencyContact,
  removeEmergencyContact,
  type EmergencyContactsStandard,
  type EmergencyContactStandard,
  type EmergencyContactInput,
  type EmergencyContactUpdateInput,
  type EmergencyContactResult,
  type PhoneNumberStandard,
} from '../../../scrapers/myChart/chart/emergencyContacts/emergencyContacts';

// ─── Settings ────────────────────────────────────────────────────────────
export {
  getNotificationPreferences,
  fetchNotificationPreferencesRaw,
  notificationPreferencesProcessor,
  processNotificationPreferences,
  type NotificationPreferencesStandard,
  type NotificationGrouperStandard,
  type NotificationConceptStandard,
  type NotificationMediaStandard,
  type NotificationOptionStandard,
  type AdditionalItemSectionStandard,
  type NotificationContactInformationStandard,
} from '../../../scrapers/myChart/chart/notificationPreferences/notificationPreferences';
export {
  getAccountSettings,
  fetchAccountSettingsRaw,
  accountSettingsProcessor,
  processAccountSettings,
  type AccountSettingsStandard,
  type PaperlessStandard,
  type PaperlessFeatureStandard,
  type ResultsReleaseStandard,
  type SecurityStandard,
  type TextMessagingStandard,
  type TextSenderStandard,
  type CareEverywhereStandard,
} from '../../../scrapers/myChart/chart/accountSettings/accountSettings';

// ─── Linked accounts / EHI export ────────────────────────────────────────
export {
  getLinkedMyChartAccounts,
  fetchLinkedAccountsRaw,
  linkedAccountsProcessor,
  processLinkedAccounts,
  type LinkedAccountsStandard,
  type LinkedOrganizationStandard,
  type LastEncounterDetailStandard,
} from '../../../scrapers/myChart/chart/otherMyCharts/otherMyCharts';
export {
  getEhiExportTemplates,
  fetchEhiExportRaw,
  ehiExportProcessor,
  processEhiExport,
  type EhiExportStandard,
  type EhiTemplateStandard,
} from '../../../scrapers/myChart/chart/ehiExport/ehiExport';
export {
  requestEhiExport,
  type EhiExportRequestParams,
  type EhiExportRequestResult,
} from '../../../scrapers/myChart/chart/ehiExport/ehiExportRequest';
export {
  getSchedulingOptions,
  fetchSchedulingOptionsRaw,
  schedulingOptionsProcessor,
  processSchedulingOptions,
  getAppointmentSlots,
  fetchAppointmentSlotsRaw,
  appointmentSlotsProcessor,
  processAppointmentSlots,
  scheduleAppointment,
  type SchedulingSelection,
  type AppointmentSlotsOptions,
  type ScheduleAppointmentParams,
  type ScheduledAppointment,
  type SchedulingOptionsStandard,
  type SchedulingProviderStandard,
  type SchedulingDepartmentStandard,
  type AppointmentSlotsStandard,
  type AppointmentSlotStandard,
} from '../../../scrapers/myChart/chart/scheduling/scheduling';
export {
  cancelAppointment,
  type CancelAppointmentParams,
  type CancelledAppointment,
} from '../../../scrapers/myChart/chart/scheduling/cancelAppointment';
export {
  getRequestedRecords,
  fetchRequestedRecordsRaw,
  requestedRecordsProcessor,
  processRequestedRecords,
  RELEASE_STATUS,
  type RequestedRecordsStandard,
  type ReleaseStandard,
} from '../../../scrapers/myChart/chart/requestedRecords/requestedRecords';
export {
  downloadRequestedRecord,
  type RequestedRecordFile,
} from '../../../scrapers/myChart/chart/requestedRecords/recordDownload';

// ─── Visit notes ─────────────────────────────────────────────────────────
export {
  getVisitNotes,
  getNoteContent,
  getVisitAVS,
  fetchVisitNotesRaw,
  fetchNoteContentRaw,
  fetchVisitAvsRaw,
  visitNotesProcessor,
  processVisitNotes,
  noteContentProcessor,
  processNoteContent,
  type VisitNotesStandard,
  type VisitNoteStandard,
  type NoteContentStandard,
} from '../../../scrapers/myChart/chart/notes/notes';

// ─── Public information, no account ─────────────────────────────────────
// What a MyChart instance tells anyone about the health system behind it:
// support lines, the bookable provider directory with clinic addresses, open
// appointment availability, and billing entities. Nothing here needs
// credentials.
export {
  fetchHospitalNetworkProfile,
  fetchProviderDirectory,
  fetchOpenSlots,
  fetchProviderAvailability,
  fetchSchedulingQuestionnaire,
  submitSchedulingAnswers,
  windowDates,
  fetchBillingEntities,
  parseOrgProfile,
  PreloginEndpointError,
  INSURANCE_GATE_REASON,
  type NetworkProfileOptions,
  type ProviderDirectoryOptions,
  type OpenSlotsOptions,
  type QuestionAnswer,
  type SchedulingQuestion,
  type SchedulingQuestionnaire,
  type QuestionnaireAnswerToken,
  type QuestionChoice,
  type SchedulingWindow,
  type HospitalNetworkProfile,
  type OrgProfile,
  type PhoneNumber,
  type Provider,
  type Clinic,
  type Specialty,
  type OpenSlot,
  type SlotSearchResult,
  type BillingEntity,
  type PortalFeatures,
  type ProviderDirectory,
  type InsuranceAvailability,
} from '../../../scrapers/myChart/prelogin';

// ─── Capability registry ─────────────────────────────────────────────────
// The single source of truth for what OpenRecord can do with a MyChart
// account. The CLI, the Claude Desktop extension and the mobile app all derive
// their tool lists from it; exported here so consumers can build their own
// tool layer against exactly the same set.
export { resolveUnique, type ResolveUniqueOptions } from '../../shared/resolveUnique';
export {
  ACCOUNT_PARAM,
  ACCOUNT_PARAM_NAMES,
  PATIENT_PARAM,
  readAccountArg,
  acceptsAccountParam,
  acceptsPatientParam,
  isPublicCapability,
  CAPABILITIES,
  CAPABILITY_IDS,
  AGENT_CAPABILITIES,
  PUBLIC_CAPABILITIES,
  PUBLIC_CAPABILITY_IDS,
  WRITE_CAPABILITY_IDS,
  getCapability,
  capabilitiesByGroup,
  executeCapability,
  describeCapability,
  encodeImageId,
  decodeImageId,
  resolveRecipient,
  resolveTopic,
  type Capability,
  type CapabilityArgs,
  type CapabilityContext,
  type CapabilityKind,
  type CapabilityParam,
  type StudyImagePayload,
  type FilePayload,
  type MessageAttachmentFile,
} from '../../shared/capabilities';
export { OUTPUT_MODES, type OutputMode, type ModeOption, type ModeOutput } from '../../../scrapers/myChart/processors/processor';

// ─── Public directories — no MyChart account required ────────────────────
//
// CMS's NPI Registry and Epic's directory of MyChart instances. Both are
// public data, so these are the two scrapers here that take no session: an
// NPI turns into a provider, and a health system's name turns into the
// hostname you would then connect an account on.
export {
  fetchNpiLookupRaw,
  fetchNpiSearchRaw,
  lookupNpi,
  searchNpiRegistry,
  npiLookupProcessor,
  processNpiLookup,
  npiSearchProcessor,
  processNpiSearch,
  isNpiRegistryErrors,
  buildNpiSearchUrl,
  isValidNpi,
  NPI_REGISTRY_API_URL,
  NPI_REGISTRY_API_VERSION,
  NPI_REGISTRY_MAX_PAGE_SIZE,
  NPI_REGISTRY_MAX_SKIP,
  NPI_REGISTRY_DEFAULT_PAGE_SIZE,
  type NpiProviderType,
  type NpiSearchQuery,
  type NpiRegistryOptions,
  type NpiRegistryApiError,
  type NpiRegistryErrors,
  type NpiProviderStandard,
  type NpiSearchStandard,
  type NpiBasicStandard,
  type NpiAddressStandard,
  type NpiTaxonomyStandard,
  type NpiIdentifierStandard,
} from '../../../scrapers/npi/npiRegistry';
export {
  fetchMyChartDirectory,
  listMyCharts,
  fetchMyChartIcon,
  parseDirectoryPayload,
  toSeedEntry,
  logoUrlFor,
  MYCHART_DIRECTORY_API_URL,
  MYCHART_MEDIA_BASE,
  type MyChartInstance,
  type MyChartInstanceSeed,
  type MyChartIcon,
} from '../../../scrapers/list-all-mycharts/directory';
export {
  searchMyChartDirectory,
  getMyChartSite,
  rankDirectoryMatches,
  refreshMyChartDirectory,
  useRefreshedMyCharts,
  clearDirectoryCache,
  SANDBOX_INSTANCE,
  DEFAULT_DIRECTORY_SEARCH_LIMIT,
  MAX_DIRECTORY_SEARCH_LIMIT,
  DIRECTORY_REFRESH_INTERVAL_MS,
  type MyChartDirectoryMatch,
  type MyChartDirectorySearchResult,
  type MyChartDirectorySearchOptions,
  type MyChartDirectorySource,
} from '../../../scrapers/list-all-mycharts/searchDirectory';

// ─── High-level client ───────────────────────────────────────────────────
export {
  MyChartClient,
  type MyChartClientOptions,
  type ConnectArgs,
  type ConnectResult,
  type PendingTwoFa,
} from './client';
