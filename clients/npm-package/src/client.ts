// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * MyChartClient — high-level wrapper around a MyChart session.
 *
 * Owns the cookie jar, runs an auto-keepalive ping (default 30s), and exposes
 * one method per scraper. Returned image data preserves the structure of the
 * underlying scrapers; pixel bytes for individual images are available via
 * `DirectDownloadedImage.pixelData`.
 */

import { MyChartRequest } from '../../../scrapers/myChart/core/myChartRequest';
import {
  myChartUserPassLogin,
  myChartPasskeyLogin,
  complete2faFlow,
  areCookiesValid,
  type LoginResult,
  type TwoFaResult,
  type TwoFaDeliveryInfo,
} from '../../../scrapers/myChart/auth/login';
import { generateTotpCode } from '../../../scrapers/myChart/auth/totp';
import {
  lookupNpi,
  searchNpiRegistry,
  type NpiProviderStandard,
  type NpiRegistryErrors,
  type NpiRegistryOptions,
  type NpiSearchQuery,
  type NpiSearchStandard,
} from '../../../scrapers/npi/npiRegistry';
import {
  getMyChartSite,
  searchMyChartDirectory,
  type MyChartDirectoryMatch,
  type MyChartDirectorySearchOptions,
  type MyChartDirectorySearchResult,
} from '../../../scrapers/list-all-mycharts/searchDirectory';
import { wireSilentReauthentication, type StoredLoginParams } from '../../../scrapers/myChart/auth/loginModes';
import { NO_ACTIVE_PATIENT, type ActivePatient } from '../../../scrapers/myChart/auth/activePatient';
import { sessionStore } from '../../../scrapers/myChart/core/sessionStore';
import { CodedError } from '../../../shared/detailedError';
import type { MyChartErrorCode } from '../../../shared/errorCodes';
import type { PasskeyCredential } from '../../../scrapers/myChart/auth/softwareAuthenticator';

import { getMyChartProfile, getEmail } from '../../../scrapers/myChart/chart/profile/profile';
import { fetchHospitalNetworkProfile, type NetworkProfileOptions } from '../../../scrapers/myChart/prelogin';
import type { HospitalNetworkProfile } from '../../../scrapers/myChart/prelogin/types';
import {
  checkProxyContext,
  isOnAccountHolder,
  ensureAccountOwnerIsSelected,
  discoverProxyTargets,
  switchProxyTarget,
  verifyActiveProxyTarget,
} from '../../../scrapers/myChart/proxy/proxyContext';
import {
  runListProxyTargets,
  runSwitchProxyTarget,
  assertProxyReadContext,
} from '../../../scrapers/myChart/proxy/proxyTools';
import { getHealthSummary } from '../../../scrapers/myChart/chart/healthSummary/healthSummary';
import { getVitals } from '../../../scrapers/myChart/chart/vitals/vitals';
import { getMedications } from '../../../scrapers/myChart/chart/medications/medications';
import { getAllergies } from '../../../scrapers/myChart/chart/allergies/allergies';
import { getHealthIssues } from '../../../scrapers/myChart/chart/healthIssues/healthIssues';
import { getMedicalHistory } from '../../../scrapers/myChart/chart/medicalHistory/medicalHistory';
import { getImmunizations } from '../../../scrapers/myChart/chart/immunizations/immunizations';

import { listLabResults, getImagingResults } from '../../../scrapers/myChart/chart/labs/labResults';
import {
  downloadImagingStudyDirect,
  type DirectDownloadOptions,
  type DirectDownloadResult,
} from '../../../scrapers/myChart/eunity/imagingDirectDownload';

import { upcomingVisits, pastVisits, type PastVisitsOptions } from '../../../scrapers/myChart/chart/visits/visits';
import {
  getAppointmentSlots,
  getSchedulingOptions,
  scheduleAppointment,
  type AppointmentSlotsOptions,
  type ScheduleAppointmentParams,
} from '../../../scrapers/myChart/chart/scheduling/scheduling';
import { cancelAppointment, type CancelAppointmentParams } from '../../../scrapers/myChart/chart/scheduling/cancelAppointment';

import { listConversations, type ConversationsOptions } from '../../../scrapers/myChart/chart/messages/conversations';
import { getConversationMessages } from '../../../scrapers/myChart/chart/messages/messageThreads';
import { downloadMessageAttachment } from '../../../scrapers/myChart/chart/messages/messageAttachment';
import {
  sendNewMessage,
  getMessageRecipients,
  getMessageTopics,
  type SendNewMessageParams,
  type SendNewMessageResult,
} from '../../../scrapers/myChart/chart/messages/sendMessage';
import { sendReply, type SendReplyParams, type SendReplyResult } from '../../../scrapers/myChart/chart/messages/sendReply';
import { deleteMessage } from '../../../scrapers/myChart/chart/messages/deleteMessage';

import { getBillingHistory, downloadBillingStatement } from '../../../scrapers/myChart/chart/bills/bills';

import { getCareTeam } from '../../../scrapers/myChart/chart/careTeam/careTeam';
import { getProviderDetails } from '../../../scrapers/myChart/chart/providerDetails/providerDetails';
import { fetchProviderPhoto } from '../../../scrapers/myChart/chart/providerDetails/providerPhoto';
import { getReferrals } from '../../../scrapers/myChart/chart/referrals/referrals';
import { getInsurance } from '../../../scrapers/myChart/chart/insurance/insurance';
import { getInsuranceBenefits } from '../../../scrapers/myChart/chart/insuranceBenefits/insuranceBenefits';
import { getInsurancePayers } from '../../../scrapers/myChart/chart/insurancePayers/insurancePayers';
import { getDocuments } from '../../../scrapers/myChart/chart/documents/documents';
import { downloadDocument } from '../../../scrapers/myChart/chart/documents/documentDownload';
import { getGoals } from '../../../scrapers/myChart/chart/goals/goals';
import { getCareJourneys } from '../../../scrapers/myChart/chart/careJourneys/careJourneys';
import { getUpcomingOrders } from '../../../scrapers/myChart/chart/upcomingOrders/upcomingOrders';
import { getPreventiveCare } from '../../../scrapers/myChart/chart/preventiveCare/preventiveCare';
import { getEducationMaterials } from '../../../scrapers/myChart/chart/educationMaterials/educationMaterials';
import { getQuestionnaires } from '../../../scrapers/myChart/chart/questionnaires/questionnaires';
import { getActivityFeed } from '../../../scrapers/myChart/chart/activityFeed/activityFeed';
import { getLetters, getLetterDetails } from '../../../scrapers/myChart/chart/letters/letters';

import {
  getEmergencyContacts,
  addEmergencyContact,
  updateEmergencyContact,
  removeEmergencyContact,
  type EmergencyContactInput,
  type EmergencyContactUpdateInput,
} from '../../../scrapers/myChart/chart/emergencyContacts/emergencyContacts';

import { getLinkedMyChartAccounts } from '../../../scrapers/myChart/chart/otherMyCharts/otherMyCharts';
import { getNotificationPreferences } from '../../../scrapers/myChart/chart/notificationPreferences/notificationPreferences';
import { getAccountSettings } from '../../../scrapers/myChart/chart/accountSettings/accountSettings';
import { getEhiExportTemplates } from '../../../scrapers/myChart/chart/ehiExport/ehiExport';
import { requestEhiExport, type EhiExportRequestParams } from '../../../scrapers/myChart/chart/ehiExport/ehiExportRequest';
import { getRequestedRecords } from '../../../scrapers/myChart/chart/requestedRecords/requestedRecords';
import { downloadRequestedRecord } from '../../../scrapers/myChart/chart/requestedRecords/recordDownload';

import { getVisitNotes, getNoteContent, getVisitAVS } from '../../../scrapers/myChart/chart/notes/notes';
import { setupPasskey, listPasskeys, deletePasskey, renamePasskey } from '../../../scrapers/myChart/auth/setupPasskey';
import { setupTotp, disableTotp } from '../../../scrapers/myChart/auth/setupTotp';
import {
  CAPABILITIES,
  executeCapability,
  getCapability,
  type Capability,
  type CapabilityArgs,
  type CapabilityContext,
} from '../../shared/capabilities';

const LIBRARY_CAPABILITIES = CAPABILITIES.filter((c) => !c.modelOnly);

/** A `modelOnly` capability is not part of the library, so it is unknown here. */
function libraryCapabilityId(id: string): string {
  if (getCapability(id)?.modelOnly) throw new Error(`Unknown capability "${id}".`);
  return id;
}

/** Options accepted by every `MyChartClient.connect*` factory. */
export interface MyChartClientOptions {
  hostname: string;
  /** Defaults to `'https'`, except auto-detected as `'http'` for localhost / hostnames without a dot. */
  protocol?: 'http' | 'https';
  /** Run a background keepalive ping every 30s. Default `true`. */
  keepalive?: boolean | undefined;
  /**
   * When the session expires mid-call, silently re-login with the connect
   * credentials and retry. Default `true`. With it off (or after
   * `fromSerialized`, which has no credentials to renew with), an expired
   * session surfaces as a `SessionExpiredError`.
   */
  autoRenew?: boolean;
}

export interface ConnectArgs extends MyChartClientOptions {
  user: string;
  pass: string;
  /** If true, skip MyChart's "send 2FA code" step (used when the consumer wants to drive delivery itself). */
  skipSendCode?: boolean;
  /** TOTP secret used to auto-complete 2FA during a silent re-login. */
  totpSecret?: string;
  /**
   * Instances with their own login portal only: the `client.request.trustedDeviceId` a previous login left.
   * Save it (it skips 2FA, so treat it as a secret) and pass it back to skip the code.
   */
  trustedDeviceId?: string;
}

// Every member carries a UNIT discriminant on purpose: with a combined
// `state: 'invalid_login' | 'error'` member, TypeScript cannot remove it when
// a caller negates the checks (`if (invalid || error) return;`), and the
// examples' narrowing silently stops working.
export type ConnectResult =
  | {
      state: 'connected';
      client: MyChartClient;
      /** Which chart the session landed on — the same object as {@link MyChartClient.activePatient}. */
      activePatient: ActivePatient;
    }
  | PendingTwoFa
  | { state: 'invalid_login'; error?: string | undefined; code?: MyChartErrorCode | undefined }
  /** `error` is prose for a person; `code` is the stable cause (`docs/error-codes.md`). */
  | { state: 'error'; error?: string | undefined; code?: MyChartErrorCode | undefined };

export interface PendingTwoFa {
  state: 'need_2fa';
  /**
   * Best-effort info about how MyChart sent the code (email/SMS, masked contact).
   * A TOTP challenge has no delivery at all, so this is genuinely `| undefined`.
   */
  delivery?: TwoFaDeliveryInfo | undefined;
  /** Approximate epoch-ms timestamp when MyChart said the code was sent. */
  sentAt?: number | undefined;
  /**
   * Submit the 6-digit code (or TOTP code) the user entered.
   * Resolves to a connected `MyChartClient` on success; throws on invalid code / error.
   *
   * Which chart that session landed on is on the client it resolves to, as
   * {@link MyChartClient.activePatient} — this returns the client rather than
   * a result object, so there is nowhere else to put it, and a caller already
   * holding a connected client can read it the same way.
   */
  complete(code: string, opts?: { isTOTP?: boolean }): Promise<MyChartClient>;
}

/**
 * High-level wrapper around an authenticated MyChart session.
 *
 * Construct via {@link MyChartClient.connect}, {@link MyChartClient.connectWithPasskey},
 * or {@link MyChartClient.fromSerialized}. The class is not directly newable.
 */
export class MyChartClient {
  /** The underlying request/session. Public for power users; usually you don't need it. */
  readonly request: MyChartRequest;

  private closed = false;

  private identity: ActivePatient = NO_ACTIVE_PATIENT;

  /**
   * Which chart this session is on, as the login that opened it reported —
   * `isAccountHolder`, the record's id, and the patient's name, DOB and MRN.
   *
   * Every field is nullable, and `null` is "the portal did not say", never
   * "no proxy access": a caller that must not write one person's records
   * against another refuses on `null` exactly as on `false`. The login spends
   * no request beyond itself, so settling a null is the caller's own call —
   * {@link discoverProxyTargets}. See {@link ActivePatient}.
   *
   * It is what the login read, not a live answer. `fromSerialized` never
   * logged in, so it reports all nulls; a silent re-login mid-session does not
   * refresh this. For a live answer, call {@link verifyActiveProxyTarget}.
   */
  get activePatient(): ActivePatient {
    return this.identity;
  }

  private constructor(request: MyChartRequest, opts: MyChartClientOptions) {
    this.request = request;
    if (opts.keepalive === false) {
      // The shared keepalive would otherwise enroll this session on its first
      // authenticated request; honor the opt-out at the source.
      request.disableAutoKeepalive = true;
    } else {
      this.startKeepalive();
    }
  }

  // ── Factories ───────────────────────────────────────────────────────────

  /**
   * Log in with username + password.
   *
   * If MyChart requires 2FA, the returned `state` is `'need_2fa'` and the
   * caller must invoke `pending.complete(code)` to obtain a connected client.
   */
  static async connect(args: ConnectArgs): Promise<ConnectResult> {
    const result = await myChartUserPassLogin({
      hostname: args.hostname,
      protocol: args.protocol,
      user: args.user,
      pass: args.pass,
      skipSendCode: args.skipSendCode,
      trustedDeviceId: args.trustedDeviceId,
    });
    return MyChartClient.wrapLoginResult(result, args, () => ({
      hostname: args.hostname,
      username: args.user,
      password: args.pass,
      totpSecret: args.totpSecret,
      trustedDeviceId: result.mychartRequest.trustedDeviceId,
      protocol: args.protocol,
    }));
  }

  /**
   * Log in with a previously-registered passkey credential. (Bypasses 2FA.)
   */
  static async connectWithPasskey(args: MyChartClientOptions & { credential: PasskeyCredential }): Promise<ConnectResult> {
    const result = await myChartPasskeyLogin({
      hostname: args.hostname,
      protocol: args.protocol,
      credential: args.credential,
    });
    // A silent re-login mutates the credential's WebAuthn signature counter in
    // place; the caller already owns the object and its persistence.
    return MyChartClient.wrapLoginResult(result, args, () => ({
      hostname: args.hostname,
      passkey: args.credential,
      protocol: args.protocol,
    }));
  }

  /**
   * Restore a connected client from a previously-serialized session.
   * Returns `null` if the JSON is malformed.
   */
  static async fromSerialized(
    json: string,
    opts?: { keepalive?: boolean | undefined }
  ): Promise<MyChartClient | null> {
    const req = await MyChartRequest.unserialize(json);
    if (!req) return null;
    return new MyChartClient(req, {
      hostname: req.hostname,
      protocol: req.protocol === 'http' ? 'http' : 'https',
      keepalive: opts?.keepalive,
    });
  }

  private static wrapLoginResult(
    result: LoginResult,
    opts: MyChartClientOptions,
    renewParams?: () => StoredLoginParams,
  ): ConnectResult {
    const wireRenewal = (client: MyChartClient) => {
      if (opts.autoRenew === false || !renewParams) return;
      wireSilentReauthentication(client.request, renewParams);
    };

    if (result.state === 'logged_in') {
      const client = new MyChartClient(result.mychartRequest, opts);
      client.identity = result.activePatient ?? NO_ACTIVE_PATIENT;
      wireRenewal(client);
      return { state: 'connected', client, activePatient: client.identity };
    }
    if (result.state === 'need_2fa') {
      // Don't start keepalive on a pending session — only after 2FA completes.
      const pendingClient = new MyChartClient(result.mychartRequest, { ...opts, keepalive: false });
      const pending: PendingTwoFa = {
        state: 'need_2fa',
        delivery: result.twoFaDelivery,
        sentAt: result.twoFaSentTime,
        complete: async (code, completeOpts) => {
          const r: TwoFaResult = await complete2faFlow({
            mychartRequest: pendingClient.request,
            code,
            isTOTP: completeOpts?.isTOTP,
          });
          if (r.state !== 'logged_in') {
            const why = r.state === 'invalid_2fa' ? 'MYCHART_INVALID_2FA_CODE' : (r.code ?? 'MYCHART_UNEXPECTED_PAGE');
            throw new CodedError(why, `2FA failed: state=${r.state}`);
          }
          pendingClient.identity = r.activePatient ?? NO_ACTIVE_PATIENT;
          // Promote: start keepalive + renewal now that we're authenticated.
          if (opts.keepalive !== false) {
            pendingClient.request.disableAutoKeepalive = false;
            pendingClient.startKeepalive();
          }
          wireRenewal(pendingClient);
          return pendingClient;
        },
      };
      return pending;
    }
    return { state: result.state, error: result.error, code: result.code };
  }

  // ── Session lifecycle ───────────────────────────────────────────────────

  /** Persist this session as a JSON blob. Pair with {@link MyChartClient.fromSerialized}. */
  async serialize(): Promise<string> {
    return this.request.serialize();
  }

  /** Cheap server-side check that the session is still authenticated. */
  async isSessionValid(): Promise<boolean> {
    return areCookiesValid(this.request);
  }

  /**
   * Earliest expiry among the session's dated cookies (ISO), or null when
   * none are visible. A bound, not a guarantee: the server-side session may
   * end sooner.
   */
  sessionCookieExpiresAt(): string | null {
    return this.request.sessionCookieExpiresAt();
  }

  /** Stop the keepalive pings and prevent further method calls. Idempotent. */
  close(): void {
    if (this.closed) return;
    this.closed = true;
    sessionStore.unregister(this.request);
  }

  /**
   * Enroll in the shared keepalive: MyChart's two keepalive endpoints pinged
   * on the official client's 30s cadence. A dead heartbeat only marks the
   * session expired; the next request renews it (if renewal credentials are
   * wired). The shared interval is unref'd, so it never holds the event loop open.
   */
  private startKeepalive() {
    if (this.closed) return;
    sessionStore.registerForKeepalive(this.request);
  }

  private req(): MyChartRequest {
    if (this.closed) throw new Error('MyChartClient has been closed');
    return this.request;
  }

  // ── Auth-related convenience ────────────────────────────────────────────

  /** Convenience: derive a current TOTP code from the user's secret. Useful for app-stored TOTP setups. */
  static totpCode(secret: string): Promise<string> {
    return generateTotpCode(secret);
  }

  // ── Capability registry ─────────────────────────────────────────────────

  /**
   * Every capability OpenRecord supports, from the shared registry
   * (`clients/shared/capabilities/`) — the same list the CLI, the Claude Desktop
   * extension and the mobile app derive their tools from. Useful for building
   * a tool layer of your own without re-deriving what exists.
   */
  static capabilities(): readonly Capability[] {
    return LIBRARY_CAPABILITIES;
  }

  /**
   * Run a capability by id against this session — `runCapability('get_visit_notes', { csn })`.
   *
   * The typed methods below are the ergonomic path and cover the same ground;
   * this is the dynamic one, for callers dispatching on a name they were
   * handed (a tool call, a CLI argument, a queue message).
   *
   * `ctx` is only consulted by the account-security capabilities, which need
   * the account password and somewhere to persist a new secret.
   */
  runCapability(id: string, args: CapabilityArgs = {}, ctx?: CapabilityContext): Promise<unknown> {
    return executeCapability(this.req(), libraryCapabilityId(id), args, ctx);
  }

  // ── Public lookups ──────────────────────────────────────────────────────
  //
  // `public`-kind capabilities read something no account owns — CMS's NPI
  // Registry, Epic's directory of MyChart instances. They are `static` because
  // there is nothing for an instance to supply: no session, no cookies, no
  // patient. Constructing a client (and therefore logging in) to look up an
  // NPI would be a login for nothing.

  /**
   * Run a `public` capability by id — `runPublicCapability('lookup_npi', { npi })`.
   *
   * The dynamic counterpart to {@link runCapability}, for a caller dispatching
   * on a name it was handed. Passing a chart capability's id here throws
   * rather than silently doing something with no session.
   */
  static runPublicCapability(id: string, args: CapabilityArgs = {}): Promise<unknown> {
    return executeCapability(null, libraryCapabilityId(id), args);
  }

  /**
   * One provider, by National Provider Identifier. `null` when the registry
   * has nobody by that number; {@link NpiRegistryErrors} when it refused the
   * query — narrow it with `isNpiRegistryErrors`.
   */
  static lookupNpi(
    npi: string,
    options?: NpiRegistryOptions,
  ): Promise<NpiProviderStandard | NpiRegistryErrors | null> {
    return lookupNpi(npi, options);
  }

  /** Providers matching a name, specialty and/or place. One page per call. */
  static searchNpiRegistry(
    query: NpiSearchQuery,
    options?: NpiRegistryOptions,
  ): Promise<NpiSearchStandard | NpiRegistryErrors> {
    return searchNpiRegistry(query, options);
  }

  /** The MyChart instances whose name, alias or hostname matches `query`. */
  static searchMyCharts(
    query: string,
    options?: MyChartDirectorySearchOptions,
  ): Promise<MyChartDirectorySearchResult> {
    return searchMyChartDirectory(query, options);
  }

  /**
   * The directory entry for one hostname, or `null` when it isn't listed.
   * Exact: no ranking, no limit. Takes a bare host or a login URL.
   */
  static getMyChartSite(hostname: string): Promise<MyChartDirectoryMatch | null> {
    return getMyChartSite(hostname);
  }

  /** What a MyChart instance publishes to anyone about its health system. */
  static getHospitalInfo(
    hostname: string,
    options?: NetworkProfileOptions,
  ): Promise<HospitalNetworkProfile> {
    return fetchHospitalNetworkProfile(hostname, options);
  }

  // ── Profile ─────────────────────────────────────────────────────────────
  getProfile() { return getMyChartProfile(this.req()); }
  getEmail()   { return getEmail(this.req()); }
  discoverProxyTargets() { return discoverProxyTargets(this.req()); }
  switchProxyTarget(target: { id?: string; displayName?: string }) { return switchProxyTarget(this.req(), target); }
  verifyActiveProxyTarget() { return verifyActiveProxyTarget(this.req()); }
  /**
   * Which record the portal is on, reported rather than thrown — the
   * non-throwing counterpart to `assertProxyReadContext`. Read `current` and
   * `determinedBy`; `determinedBy: 'unknown'` means `active` is not evidence.
   */
  checkProxyContext(patient?: string) { return checkProxyContext(this.req(), patient); }
  /** Whether the session is on the account holder's own chart; null when the portal can't tell. */
  isOnAccountHolder() { return isOnAccountHolder(this.req()); }
  /** Make the account holder's own record the active one, or throw MYCHART_ACCOUNT_OWNER_NOT_SELECTED. */
  ensureAccountOwnerIsSelected() { return ensureAccountOwnerIsSelected(this.req()); }

  // ── Patient records (proxy access) ──────────────────────────────────────
  // The client-facing pair the other three clients expose as tools. The three
  // methods above are the lower-level primitives they are built on.
  listProxyTargets() { return runListProxyTargets(this.req()); }
  switchToPatient(patient: string) { return runSwitchProxyTarget(this.req(), patient); }
  /**
   * Assert MyChart is on the patient a call is about, without changing
   * anything. Throws with the switch to run on a mismatch. `runCapability`
   * does this for you; call it directly when driving the raw scrapers.
   */
  assertProxyReadContext(patient?: string) { return assertProxyReadContext(this.req(), patient); }

  // ── Health summary / vitals ─────────────────────────────────────────────
  getHealthSummary() { return getHealthSummary(this.req()); }
  getVitals()        { return getVitals(this.req()); }

  // ── Medications ─────────────────────────────────────────────────────────
  getMedications() { return getMedications(this.req()); }

  // ── Allergies / health issues / history / immunizations ────────────────
  getAllergies()      { return getAllergies(this.req()); }
  getHealthIssues()   { return getHealthIssues(this.req()); }
  getMedicalHistory() { return getMedicalHistory(this.req()); }
  getImmunizations()  { return getImmunizations(this.req()); }

  // ── Labs / imaging ──────────────────────────────────────────────────────
  listLabResults()                                                   { return listLabResults(this.req()); }
  getImagingResults(options?: { followSaml?: boolean })              { return getImagingResults(this.req(), options); }
  /**
   * Download imaging study image data via eUnity. Returns parsed series and
   * (if not skipped) raw `pixelData` Buffers per image.
   *
   * `outputDir` is required by the underlying scraper for filesystem writes;
   * pass `options.skipFileWrite: true` to keep results in-memory only.
   */
  downloadImagingStudy(
    fdiContext: Parameters<typeof downloadImagingStudyDirect>[1],
    studyName: string,
    outputDir: string,
    options?: DirectDownloadOptions,
  ): Promise<DirectDownloadResult> {
    return downloadImagingStudyDirect(this.req(), fdiContext, studyName, outputDir, options);
  }

  // ── Visits ──────────────────────────────────────────────────────────────
  upcomingVisits()                          { return upcomingVisits(this.req()); }
  pastVisits(options?: PastVisitsOptions)      { return pastVisits(this.req(), options); }

  // ── Scheduling ──────────────────────────────────────────────────────────
  getSchedulingOptions()                    { return getSchedulingOptions(this.req()); }
  getAppointmentSlots(options: AppointmentSlotsOptions) { return getAppointmentSlots(this.req(), options); }
  /**
   * Book an open slot from {@link getAppointmentSlots} — a real appointment on
   * the clinic's calendar, billed to the insurance on file. Resolves only once
   * {@link upcomingVisits} lists it; every refusal throws with a code.
   */
  async scheduleAppointment(params: ScheduleAppointmentParams) {
    return (await scheduleAppointment(this.req(), params)).result;
  }
  /** Move an upcoming visit whose `CanReschedule` is true to a slot from {@link getAppointmentSlots} with `rescheduleCsn`. */
  async rescheduleAppointment(params: ScheduleAppointmentParams & { rescheduleCsn: string }) {
    return (await scheduleAppointment(this.req(), params)).result;
  }
  /** Cancel an upcoming visit whose `CanDirectlyCancel` is true. Resolves only once {@link upcomingVisits} no longer lists it. */
  async cancelAppointment(params: CancelAppointmentParams) {
    return (await cancelAppointment(this.req(), params)).result;
  }

  // ── Visit notes ─────────────────────────────────────────────────────────
  getVisitNotes(csn: string)                { return getVisitNotes(this.req(), csn); }
  getNoteContent(params: { csn: string; lrpId: string; hnoId: string; hnoDat: string }) {
    return getNoteContent(this.req(), params);
  }
  getVisitAVS(csn: string)                  { return getVisitAVS(this.req(), csn); }

  // ── Messages ────────────────────────────────────────────────────────────
  listConversations(options?: ConversationsOptions)   { return listConversations(this.req(), options); }
  getConversationMessages(conversationId: string)           { return getConversationMessages(this.req(), conversationId); }
  getMessageAttachment(conversationId: string, attachmentId: string) {
    return downloadMessageAttachment(this.req(), conversationId, attachmentId);
  }
  sendMessage(params: SendNewMessageParams): Promise<SendNewMessageResult> {
    return sendNewMessage(this.req(), params);
  }
  sendReply(params: SendReplyParams): Promise<SendReplyResult>  { return sendReply(this.req(), params); }
  deleteMessage(conversationId: string)                         { return deleteMessage(this.req(), conversationId); }
  getMessageRecipients(token: string)                           { return getMessageRecipients(this.req(), token); }
  getMessageTopics(token: string)                               { return getMessageTopics(this.req(), token); }

  // ── Bills ───────────────────────────────────────────────────────────────
  getBillingHistory() { return getBillingHistory(this.req()); }
  /** One statement's PDF bytes, by the `RecordID` from {@link getBillingHistory}. */
  downloadBillingStatement(recordId: string) { return downloadBillingStatement(this.req(), recordId); }

  // ── Care coordination ──────────────────────────────────────────────────
  getCareTeam()           { return getCareTeam(this.req()); }
  getProviderDetails(providerId: string) { return getProviderDetails(this.req(), providerId); }
  getProviderPhoto(photoUrl: string) { return fetchProviderPhoto(this.req(), photoUrl); }
  getReferrals()          { return getReferrals(this.req()); }
  getInsurance()          { return getInsurance(this.req()); }
  getInsuranceBenefits()  { return getInsuranceBenefits(this.req()); }
  getInsurancePayers()    { return getInsurancePayers(this.req()); }
  getDocuments()          { return getDocuments(this.req()); }
  downloadDocument(documentId: string) { return downloadDocument(this.req(), documentId); }
  getGoals()              { return getGoals(this.req()); }
  getCareJourneys()       { return getCareJourneys(this.req()); }
  getUpcomingOrders()     { return getUpcomingOrders(this.req()); }
  getPreventiveCare()     { return getPreventiveCare(this.req()); }
  getEducationMaterials() { return getEducationMaterials(this.req()); }
  getQuestionnaires()     { return getQuestionnaires(this.req()); }
  getActivityFeed()       { return getActivityFeed(this.req()); }
  getLetters()            { return getLetters(this.req()); }
  getLetterDetails(hnoId: string, csn: string) { return getLetterDetails(this.req(), hnoId, csn); }

  // ── Emergency contacts ─────────────────────────────────────────────────
  getEmergencyContacts()                              { return getEmergencyContacts(this.req()); }
  addEmergencyContact(input: EmergencyContactInput)   { return addEmergencyContact(this.req(), input); }
  updateEmergencyContact(input: EmergencyContactUpdateInput) { return updateEmergencyContact(this.req(), input); }
  removeEmergencyContact(id: string)                  { return removeEmergencyContact(this.req(), id); }

  // ── Account settings ───────────────────────────────────────────────────
  getNotificationPreferences() { return getNotificationPreferences(this.req()); }
  getAccountSettings()         { return getAccountSettings(this.req()); }

  // ── Linked accounts / EHI export ───────────────────────────────────────
  getLinkedMyChartAccounts() { return getLinkedMyChartAccounts(this.req()); }
  getEhiExportTemplates()    { return getEhiExportTemplates(this.req()); }
  /**
   * File an EHI export request — a real request staff process over hours to
   * days, which cannot be withdrawn from here. MyChart answering is not proof
   * it was queued: confirm with {@link getRequestedRecords}, where a queued
   * export appears under `pendingReleases` with `type: 'EHI'`.
   */
  async requestEhiExport(params: EhiExportRequestParams = {}) {
    return (await requestEhiExport(this.req(), params)).result;
  }
  /** Every release MyChart is preparing or holding — the status poll for an EHI export. */
  getRequestedRecords() { return getRequestedRecords(this.req()); }
  /** One released package's bytes, by a `releaseId` from {@link getRequestedRecords}. */
  downloadRequestedRecord(releaseId: string) { return downloadRequestedRecord(this.req(), releaseId); }

  // ── Account security ───────────────────────────────────────────────────
  // These change how the patient signs in. Persisting whatever they hand back
  // (the passkey credential, the TOTP secret) is the caller's job — this
  // library deliberately owns no credential store.
  // `name` is what the patient sees in MyChart's security settings. Omitted,
  // MyChart names the credential itself ("Passkey 2"), which they cannot tell
  // from their own passkeys.
  setupPasskey(name?: string)   { return setupPasskey(this.req(), name); }
  listPasskeys()                { return listPasskeys(this.req()); }
  deletePasskey(rawId: string)  { return deletePasskey(this.req(), rawId); }
  renamePasskey(rawId: string, newName: string) {
    return renamePasskey(this.req(), rawId, newName);
  }
  setupTotp(password: string)   { return setupTotp(this.req(), password); }
  disableTotp(password: string, totpSecret: string) {
    return disableTotp(this.req(), password, totpSecret);
  }
}
