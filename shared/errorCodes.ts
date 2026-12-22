// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The stable code on every failure this library reports, so a consumer can
 * branch on the cause and log it without reading an error message.
 *
 * A message is prose: it gets reworded, and `NoSchedulingSelectionError`
 * already carries a comment saying as much. A consumer that matches on one
 * breaks silently the day it changes. `err.name` is no better — a blocked
 * host, a WAF block page and a parse failure all arrive as `Error`.
 *
 * These values are part of the package's API: a code never changes meaning or
 * spelling without a major version, and a new one is a minor. Codes
 * documented in `docs/error-codes.md`, which is the contract.
 *
 * A code, and the `message`/`status`/`path` beside it, never carry chart data
 * — they are what a consumer's logs and our telemetry read. Only
 * `DetailedError.detailedMessage` may name a patient, a document or what a
 * page said, and it is for the user and Claude, never a log.
 */
export const MYCHART_ERROR_CODES = [
  // --- What MyChart answered with -----------------------------------------
  /** A non-2xx status. `status` on the error says which. */
  'MYCHART_HTTP_ERROR',
  /** Epic's own ASP.NET error page, served 200 or pointed at by a redirect. */
  'MYCHART_ERROR_PAGE',
  /** The web application firewall in front of MyChart rejected the request; MyChart never saw it. */
  'MYCHART_WAF_BLOCKED',
  /**
   * An HTML activity page that is the payload redirected to MyChart's Home page
   * instead: this account or organization does not offer it. Nothing was read.
   */
  'MYCHART_ACTIVITY_NOT_SERVED',

  // --- Never reached MyChart at all ---------------------------------------
  /** The host took the connection and did not answer inside the two-minute deadline. */
  'MYCHART_TIMEOUT',
  /** The request never got an answer: DNS, a refused or reset connection, an unreachable host. */
  'MYCHART_NETWORK',
  /** The TLS handshake failed — an expired, self-signed or wrong-host certificate, or no shared protocol. */
  'MYCHART_TLS',

  // --- Session and tokens --------------------------------------------------
  /** The session expired and could not be renewed automatically. Sign in again. */
  'MYCHART_SESSION_EXPIRED',
  /** A page carried no antiforgery token, so the API behind it would refuse every call. */
  'MYCHART_NO_VERIFICATION_TOKEN',

  // --- The host ------------------------------------------------------------
  /** This library does not scrape this host (a portal aggregator, not an instance). Permanent. */
  'MYCHART_UNSUPPORTED_HOST',
  /** No MyChart mount found under the host, so there is nothing to sign in to. */
  'MYCHART_MOUNT_NOT_FOUND',

  // --- Signing in ----------------------------------------------------------
  /** Terms & Conditions blocked the sign-in and the attempt to accept them failed. */
  'MYCHART_TERMS_ACCEPT_FAILED',
  /** The instance does not offer passkey sign-in. Permanent for this host. */
  'MYCHART_PASSKEY_UNAVAILABLE',
  /** MyChart would not issue a WebAuthn challenge — signing in, or registering a new passkey. */
  'MYCHART_PASSKEY_CHALLENGE_FAILED',
  /** MyChart rejected the stored passkey itself, after the signature-counter retries. Register a new one. */
  'MYCHART_PASSKEY_REJECTED',
  /** The account must finish two-step-verification enrollment in the portal itself first. */
  'MYCHART_2FA_ENROLLMENT_REQUIRED',
  /** MyChart rejected the username and password. */
  'MYCHART_INVALID_LOGIN',
  /** Nothing stored can sign in: no password, or a passkey that failed with no password behind it. */
  'MYCHART_NO_CREDENTIALS',
  /** MyChart wants a 2FA code and nothing stored can answer it. A person has to sign in. */
  'MYCHART_2FA_REQUIRED',
  /** MyChart rejected the code generated from a TOTP secret — a stored one, or one setup just issued. */
  'MYCHART_TOTP_REJECTED',
  /**
   * A passkey or authenticator registered here would never be used, so there
   * is nothing to retry: the health system signs in through its own login
   * portal. This library's own determination, never a reading of a status.
   */
  'MYCHART_CREDENTIAL_SETUP_UNSUPPORTED',
  /** TOTP is already on, so MyChart will not show the secret again. Turn it off in the portal first. */
  'MYCHART_TOTP_ALREADY_ENABLED',
  /** MyChart rejected the 2FA code it was given. Ask for it again. */
  'MYCHART_INVALID_2FA_CODE',
  /**
   * The sign-in ended on a page this library does not recognise. Honest rather
   * than useful: it is the code to grep for when a host needs new work.
   */
  'MYCHART_UNEXPECTED_PAGE',

  // --- Patient records (proxy access) --------------------------------------
  /**
   * Which patient records this account can reach could not be determined. NOT
   * the same as reaching none: nothing may be read on the assumption that the
   * session is on the account holder's own chart.
   */
  'MYCHART_PROXY_DISCOVERY_FAILED',
  /** The account holder's own record could not be made the active one, or the portal can't tell whether it is. */
  'MYCHART_ACCOUNT_OWNER_NOT_SELECTED',

  // --- Documents and files -------------------------------------------------
  /** No such document on this record: MyChart answered the lookup with a literal `null`. */
  'MYCHART_NO_SUCH_DOCUMENT',
  /** MyChart lists the document but serves no file for it. Not a transport failure. */
  'MYCHART_DOCUMENT_NOT_RELEASED',
  /** The download answered, but with an empty body or a web page where the file should be. */
  'MYCHART_DOWNLOAD_FAILED',

  // --- EHI export and record releases --------------------------------------
  /** No such release on this record. Take the id from a `releaseId` in get_requested_records. */
  'MYCHART_NO_SUCH_RELEASE',
  /**
   * The release is held but MyChart has no file for it yet, or no longer has
   * one: still being prepared, expired, revoked or failed. `get_requested_records`
   * says which — an export being built is the one case worth polling.
   */
  'MYCHART_RELEASE_NOT_READY',
  /** This instance offers no EHI export at all: it serves the activity but publishes no template. Permanent for this host. */
  'MYCHART_EHI_EXPORT_UNAVAILABLE',
  /** The template asked for is not one this instance offers, or it offers several and none was named. Fixable by the caller. */
  'MYCHART_NO_SUCH_EHI_TEMPLATE',
  /**
   * A write answered with a success and the read-back after it does not show
   * it: what it created is not listed, or what it removed still is. The write
   * is the thing to treat as not done.
   */
  'MYCHART_WRITE_NOT_CONFIRMED',
  /** MyChart already holds an EHI export request for this record, so a second was not submitted. */
  'MYCHART_EHI_EXPORT_EXISTS',

  // --- Before login --------------------------------------------------------
  /** A pre-login endpoint (discovery, open scheduling) did not answer with its data. */
  'MYCHART_PRELOGIN_ENDPOINT_FAILED',
  /** The instance does not offer the specialty, provider, reason for visit, reschedule or cancellation that was asked for. */
  'MYCHART_NO_SCHEDULING_SELECTION',

  // --- Scheduling ----------------------------------------------------------
  /** The appointment time is no longer open, or MyChart would not hold it. Pick another. */
  'MYCHART_SLOT_UNAVAILABLE',
  /** MyChart refused the booking or cancellation itself (its own message is in the detail). Nothing was changed. */
  'MYCHART_SCHEDULING_REFUSED',
  /** The visit type asks screening questions first, and this library does not answer clinical questions. */
  'MYCHART_SCHEDULING_QUESTIONS_REQUIRED',
  /** MyChart requires something the call did not pass — comments, a reschedule or cancel reason. Fixable by the caller. */
  'MYCHART_SCHEDULING_DETAILS_REQUIRED',
  /** A shape this library cannot handle yet. Not the instance's fault. */
  'MYCHART_NOT_IMPLEMENTED',
] as const;

export type MyChartErrorCode = (typeof MYCHART_ERROR_CODES)[number];

type CodeName<C> = C extends `MYCHART_${infer Name}` ? Name : never;

/**
 * Each code by its name without the prefix: `MyChartErrors.UNSUPPORTED_HOST`
 * is `'MYCHART_UNSUPPORTED_HOST'`. For a consumer that branches on a code, so
 * TypeScript checks the name rather than leaving a string literal to be
 * misspelled.
 */
export const MyChartErrors = Object.freeze(
  Object.fromEntries(MYCHART_ERROR_CODES.map((code) => [code.slice('MYCHART_'.length), code])),
) as { readonly [C in MyChartErrorCode as CodeName<C>]: C };

const CODES: ReadonlySet<string> = new Set(MYCHART_ERROR_CODES);

/**
 * The code on anything thrown, or null when this library did not classify it
 * — a bug of ours, a platform error, a consumer's own throw. Null is the
 * honest answer: a consumer maps it to its own "unknown" rather than being
 * handed a neighbouring code that means something specific.
 */
export function myChartErrorCode(error: unknown): MyChartErrorCode | null {
  if (typeof error !== 'object' || error === null) return null;
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' && CODES.has(code) ? (code as MyChartErrorCode) : null;
}
