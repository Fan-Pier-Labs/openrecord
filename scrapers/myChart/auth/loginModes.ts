// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The two ways a client logs in with stored credentials, split by who asked.
 *
 * - `machineLogin` — nobody asked: session renewal mid-request, background
 *   refreshes, app-launch reconnects. It either works silently or fails. It
 *   NEVER makes MyChart send a 2FA code.
 * - `humanLogin` — a person just asked for something (a tool call they
 *   prompted, a CLI command, a sign-in screen). It may make MyChart text or
 *   email a code, and hands back the pending login so the caller can collect
 *   that code and finish with `complete2faFlow`.
 *
 * The rule behind the split: a code may only be sent by a caller that keeps
 * the pending login and can accept the code afterwards. A renewal hook can't —
 * it would send a code nobody can type in, then discard the login. Two
 * functions rather than a flag, so a background caller can't pick the wrong
 * mode by accident. Diagrams: docs/login-modes.md.
 *
 * Both share one ladder: saved passkey (with WebAuthn signature-counter
 * retry) → username + password → TOTP-secret 2FA. Only the last rung differs.
 *
 * ## Which chart a new session starts on
 *
 * **Not guaranteed.** A sign-in is believed to land on the account holder's
 * own record — it is what fake-mychart models, and `core/sessionRenewal.ts`
 * assumes it when it re-arms a proxy context after a silent re-login — but
 * that has never been confirmed against a live proxy-capable instance, and
 * MyChart's active patient is server-side session state we do not control.
 *
 * So neither function asks a caller to take it on trust: a `logged_in`
 * outcome carries `activePatient`, read for free off the page the login
 * already fetched. A caller whose rule is "only ever read the account
 * holder's own chart" checks `isAccountHolder === true` and refuses on
 * `false` *and* on `null` — null being "the portal didn't say", which
 * `confirmActivePatient` clears up with one more request.
 */

import type { MyChartRequest } from '../core/myChartRequest';
import { myChartUserPassLogin, myChartPasskeyLogin, complete2faFlow, type TwoFaDeliveryInfo } from './login';
import { passkeyLoginWithCounterRetry } from './passkeyLoginRetry';
import { generateTotpCode } from './totp';
import type { PasskeyCredential } from './softwareAuthenticator';
import { NO_ACTIVE_PATIENT, activePatientFrom, type ActivePatient } from './activePatient';
import { discoverProxyTargets } from '../proxy/proxyContext';
import { getMyChartProfile } from '../chart/profile/profile';
import { logger } from '../../../shared/logger';
import { myChartErrorCode, type MyChartErrorCode } from '../../../shared/errorCodes';

export type { ActivePatient } from './activePatient';

/**
 * Every optional here is `| undefined` on purpose: each client reads these out of
 * its own credential store, where "nothing saved" surfaces as an explicit
 * undefined, and every read below is a truthiness or `??` check — so an absent
 * key and an undefined one mean the same thing.
 */
export type StoredLoginParams = {
  hostname: string;
  username?: string | undefined;
  password?: string | undefined;
  /** TOTP secret for non-interactive 2FA. */
  totpSecret?: string | null | undefined;
  /**
   * Locally stored passkey. Mutated in place — a login advances its WebAuthn
   * signature counter — so persist it from `onPasskeyUsed` or the next login
   * starts a counter-desync recovery dance.
   *
   * (No transport parameter: scrapers/http.ts picks the platform's transport —
   * native-cookie fetch on device, jar-driven fetch on Node/Bun — on its own.)
   */
  passkey?: PasskeyCredential | null | undefined;
  /** Saved `mychartRequest.trustedDeviceId` — lets a custom login portal (customPortals.ts) skip 2FA. */
  trustedDeviceId?: string | null | undefined;
  /** 'http' for local fake-mychart; defaults to https. */
  protocol?: string | undefined;
  /**
   * False refuses MyChart's Terms & Conditions wall instead of accepting it:
   * the login ends as `terms_not_accepted` and the session is unusable.
   *
   * Accepting is a legal act on the person's account, so a caller running with
   * nobody present — an unattended weekly pull — passes false and asks the
   * person to sign in. Defaults to accepting, which is what every caller did
   * before the option existed. See docs/login-modes.md.
   */
  acceptTerms?: boolean | undefined;
  /**
   * True reads `GET /ProxySwitch` after a successful login — one request, and
   * `/Home` as a second only when the login page carried no print header — to
   * settle `activePatient` from the JSON surface captured from live instances,
   * instead of accepting what the login page gave away for free.
   *
   * Off by default, so the ordinary login stays exactly as many round trips as
   * it was. Worth turning on for an unattended pull that must refuse to store
   * records unless it knows whose they are: **the one instance probed needs
   * it.** Its `/Home` advertises the records only through the React
   * personalization payload, which carries no selection flag, so the free read
   * there returns the patient's name, DOB and MRN but `isAccountHolder: null`.
   *
   * It never fails a login — a confirmation that errors leaves the free values
   * in place and logs. And `wireSilentReauthentication` re-reads these params
   * at renewal time, so a client that sets this pays the request on every
   * silent re-login too.
   */
  confirmActivePatient?: boolean | undefined;
  /** A passkey login succeeded — persist the bumped signature counter. */
  onPasskeyUsed?: ((credential: PasskeyCredential) => void | Promise<void>) | undefined;
  /** The passkey was rejected as invalid (not a network error) — safe to delete. */
  onPasskeyInvalid?: ((credential: PasskeyCredential) => void | Promise<void>) | undefined;
};

export type MachineLoginOutcome =
  | {
      state: 'logged_in';
      mychartRequest: MyChartRequest;
      /**
       * Which chart this session is on. Always present, every field nullable —
       * see {@link ActivePatient} for what each null means and
       * {@link StoredLoginParams.confirmActivePatient} for spending a request
       * to remove them.
       */
      activePatient: ActivePatient;
      termsPresented?: boolean | undefined;
    }
  /** MyChart wants a 2FA code and nothing stored can answer it. Retrying won't help; a person has to sign in. */
  | { state: 'needs_human'; reason: string; code: MyChartErrorCode }
  /**
   * `acceptTerms: false` only: MyChart is holding the account behind new Terms
   * & Conditions and we left them standing. Retrying won't help — a person has
   * to sign in and read them.
   */
  | { state: 'terms_not_accepted'; reason: string; code: MyChartErrorCode }
  | { state: 'failed'; reason: string; code: MyChartErrorCode };

export type HumanLoginOutcome =
  | {
      state: 'logged_in';
      mychartRequest: MyChartRequest;
      /** See {@link MachineLoginOutcome}. */
      activePatient: ActivePatient;
      termsPresented?: boolean | undefined;
    }
  /**
   * MyChart sent a code. Keep `mychartRequest` — it is the half-finished
   * login — and pass it with the user's code to `complete2faFlow`.
   */
  | {
      state: 'need_2fa';
      mychartRequest: MyChartRequest;
      delivery?: TwoFaDeliveryInfo | undefined;
      sentAt?: number | undefined;
    }
  | { state: 'invalid_login'; reason: string; code: MyChartErrorCode }
  /** See {@link MachineLoginOutcome}. */
  | { state: 'terms_not_accepted'; reason: string; code: MyChartErrorCode }
  | { state: 'failed'; reason: string; code: MyChartErrorCode };

/**
 * Log in without a person present. Never sends a 2FA code.
 *
 * On success, `activePatient` says which chart the session landed on. Which
 * chart that is, is not guaranteed — see the note at the top of this file.
 */
export async function machineLogin(params: StoredLoginParams): Promise<MachineLoginOutcome> {
  const outcome = await loginLadder(params, false);
  if (outcome.state === 'need_2fa') {
    // Unreachable in practice — the ladder only reports need_2fa when it sent
    // a code — but a pending login here has nobody to finish it.
    return { state: 'needs_human', reason: '2FA required and no TOTP secret is stored', code: 'MYCHART_2FA_REQUIRED' };
  }
  if (outcome.state === 'invalid_login') return { state: 'failed', reason: `login failed (invalid_login: ${outcome.reason})`, code: outcome.code };
  if (outcome.state === 'logged_in') return withConfirmedActivePatient(outcome, params);
  return outcome;
}

/**
 * Log in because a person asked to. May make MyChart text or email a code;
 * on `need_2fa` the caller owns the pending login and must collect the code.
 *
 * On success, `activePatient` says which chart the session landed on. Which
 * chart that is, is not guaranteed — see the note at the top of this file.
 * A login finished later with `complete2faFlow` carries the same field.
 */
export async function humanLogin(params: StoredLoginParams): Promise<HumanLoginOutcome> {
  const outcome = await loginLadder(params, true);
  if (outcome.state === 'needs_human') {
    // Also unreachable: with sending allowed, a 2FA wall comes back as need_2fa.
    return { state: 'failed', reason: outcome.reason, code: outcome.code };
  }
  if (outcome.state === 'logged_in') return withConfirmedActivePatient(outcome, params);
  return outcome;
}

/**
 * Settle `activePatient` against `/ProxySwitch`, and against `/Home` only if
 * `fallback` did not already carry that page's print header.
 *
 * Only the record list is reliably missing: a login that landed on `/Home` has
 * already read the header, and it is the same header `getMyChartProfile` would
 * fetch — so re-reading it would be a duplicate request. `/Home` is fetched
 * only for a login that ended elsewhere (the Terms & Conditions wall, an
 * instance whose post-2FA landing page is not Home).
 *
 * `fallback` is that free read, and it is what comes back whole if either
 * request fails, because a login that worked must not be failed over this.
 * `ProxyDiscoveryFailedError` is the failure to expect: since #662 a discovery
 * that nothing answered throws rather than returning `[]`, and that has to stay
 * an honest `source: 'login-page'` — labelling "could not tell" as `confirmed`
 * is the one thing this function must never do.
 *
 * `autoRenew: false` because a login does not re-enter itself: a session this
 * new cannot legitimately be expired, and the caller has not wired its renewal
 * hook yet.
 *
 * Exported for `MyChartClient`, which logs in through `myChartUserPassLogin`
 * rather than through the modes here and so has to spend these requests
 * itself.
 */
export async function readConfirmedActivePatient(
  mychartRequest: MyChartRequest,
  fallback: ActivePatient,
): Promise<ActivePatient> {
  try {
    const [targets, profile] = await Promise.all([
      discoverProxyTargets(mychartRequest, { autoRenew: false }),
      fallback.name === null ? getMyChartProfile(mychartRequest, { autoRenew: false }) : null,
    ]);
    const confirmed = activePatientFrom(targets, profile, 'confirmed');
    return {
      ...confirmed,
      // Null whenever the header was not re-fetched, because we already had it.
      name: confirmed.name ?? fallback.name,
      dob: confirmed.dob ?? fallback.dob,
      mrn: confirmed.mrn ?? fallback.mrn,
    };
  } catch (error) {
    // Never fail a good login over this. The free read stands, nulls and all,
    // which is the right answer for a `ProxyDiscoveryFailedError`: a caller
    // that must not read the wrong chart checks rather than proceeding.
    logger.warn(`Could not confirm which patient ${mychartRequest.hostname} signed in as: ${(error as Error).message}`);
    return fallback;
  }
}

/** {@link readConfirmedActivePatient}, folded onto a `logged_in` outcome when the caller asked for it. */
async function withConfirmedActivePatient<T extends { activePatient: ActivePatient }>(
  outcome: T & { mychartRequest: MyChartRequest },
  params: StoredLoginParams,
): Promise<T> {
  if (!params.confirmActivePatient) return outcome;
  return { ...outcome, activePatient: await readConfirmedActivePatient(outcome.mychartRequest, outcome.activePatient) };
}

async function loginLadder(
  params: StoredLoginParams,
  maySendCode: boolean,
): Promise<HumanLoginOutcome | { state: 'needs_human'; reason: string; code: MyChartErrorCode }> {
  const { hostname, protocol } = params;
  // Why the passkey rung failed, kept for the report the ladder ends with: the
  // password rung runs next and a thrown cause (an unsupported host) is
  // otherwise logged and lost.
  let passkeyCode: MyChartErrorCode | null = null;

  if (params.passkey) {
    const credential = params.passkey;
    try {
      const result = await passkeyLoginWithCounterRetry(
        (cred) => myChartPasskeyLogin({ hostname, credential: cred, protocol, acceptTerms: params.acceptTerms }),
        credential,
      );
      if (result.state === 'logged_in') {
        await params.onPasskeyUsed?.(credential);
        return {
          state: 'logged_in',
          mychartRequest: result.mychartRequest,
          activePatient: result.activePatient ?? NO_ACTIVE_PATIENT,
          termsPresented: result.termsPresented,
        };
      }
      if (result.state === 'terms_not_accepted') {
        // The passkey worked. Falling back to the password would hit the same
        // wall and could make MyChart send a code, so stop here.
        await params.onPasskeyUsed?.(credential);
        return { state: 'terms_not_accepted', reason: result.error ?? 'MyChart is holding the account behind new Terms & Conditions', code: 'MYCHART_TERMS_NOT_ACCEPTED' };
      }
      logger.warn(`Passkey login for ${hostname} failed (${result.state}), falling back to password`);
      passkeyCode = result.code ?? (result.state === 'invalid_login' ? 'MYCHART_PASSKEY_REJECTED' : null);
      if (result.state === 'invalid_login') {
        // Genuinely rejected, not a network blip — counter retry already ruled
        // out a signature-counter desync.
        await params.onPasskeyInvalid?.(credential);
      }
    } catch (error) {
      // Network/timeout errors keep the passkey — it may be perfectly valid.
      logger.warn(`Passkey login for ${hostname} threw (${(error as Error).message}), falling back to password`);
      passkeyCode = myChartErrorCode(error);
    }
  }

  if (!params.username || !params.password) {
    return params.passkey
      ? { state: 'failed', reason: 'passkey login failed and no password is available', code: passkeyCode ?? 'MYCHART_NO_CREDENTIALS' }
      : { state: 'failed', reason: 'no stored credentials', code: 'MYCHART_NO_CREDENTIALS' };
  }

  const sendCode = maySendCode && !params.totpSecret;
  const userPass = await myChartUserPassLogin({
    hostname,
    user: params.username,
    pass: params.password,
    skipSendCode: !sendCode,
    protocol,
    trustedDeviceId: params.trustedDeviceId,
    acceptTerms: params.acceptTerms,
  });

  if (userPass.state === 'logged_in') {
    return {
      state: 'logged_in',
      mychartRequest: userPass.mychartRequest,
      activePatient: userPass.activePatient ?? NO_ACTIVE_PATIENT,
      termsPresented: userPass.termsPresented,
    };
  }

  if (userPass.state === 'terms_not_accepted') {
    return { state: 'terms_not_accepted', reason: userPass.error ?? 'MyChart is holding the account behind new Terms & Conditions', code: 'MYCHART_TERMS_NOT_ACCEPTED' };
  }

  if (userPass.state === 'need_2fa') {
    if (params.totpSecret) {
      const code = await generateTotpCode(params.totpSecret);
      const twoFa = await complete2faFlow({
        mychartRequest: userPass.mychartRequest,
        code,
        isTOTP: true,
        acceptTerms: params.acceptTerms,
      });
      if (twoFa.state === 'logged_in') {
        // complete2faFlow returns its own request object — that is the one
        // carrying the authenticated cookies.
        return {
          state: 'logged_in',
          mychartRequest: twoFa.mychartRequest,
          activePatient: twoFa.activePatient ?? NO_ACTIVE_PATIENT,
          termsPresented: twoFa.termsPresented,
        };
      }
      if (twoFa.state === 'terms_not_accepted') {
        // The code was right; the wall is what stopped us.
        return { state: 'terms_not_accepted', reason: 'MyChart is holding the account behind new Terms & Conditions', code: 'MYCHART_TERMS_NOT_ACCEPTED' };
      }
      return { state: 'failed', reason: `TOTP code rejected (${twoFa.state})`, code: twoFa.code ?? 'MYCHART_TOTP_REJECTED' };
    }
    if (!sendCode) {
      return { state: 'needs_human', reason: '2FA required and no TOTP secret is stored', code: 'MYCHART_2FA_REQUIRED' };
    }
    return {
      state: 'need_2fa',
      mychartRequest: userPass.mychartRequest,
      delivery: userPass.twoFaDelivery,
      sentAt: userPass.twoFaSentTime,
    };
  }

  if (userPass.state === 'invalid_login') {
    return { state: 'invalid_login', reason: userPass.error ?? 'Username or password is incorrect', code: userPass.code ?? 'MYCHART_INVALID_LOGIN' };
  }

  // The user/pass rung's own code where it has one, so a mount that was never
  // found or terms that would not accept survive the ladder as themselves.
  return { state: 'failed', reason: `login failed (${userPass.state}${userPass.error ? `: ${userPass.error}` : ''})`, code: userPass.code ?? passkeyCode ?? 'MYCHART_UNEXPECTED_PAGE' };
}

/**
 * Wire a request's `reauthenticate` hook to `machineLogin` — renewal happens
 * mid-request with nobody to type a code, so it is always machine mode.
 *
 * `getParams` runs at renewal time, not wiring time, so it can re-read
 * credential stores that may have changed since login (a passkey registered
 * mid-session, an updated password). On success the fresh session state is
 * adopted onto the SAME request object — everything holding a reference keeps
 * working — and `onRenewed` runs so the client can re-persist its cookie
 * cache.
 */
export function wireSilentReauthentication(
  mychartRequest: MyChartRequest,
  getParams: () => StoredLoginParams | Promise<StoredLoginParams>,
  onRenewed?: (mychartRequest: MyChartRequest) => void | Promise<void>,
): void {
  mychartRequest.reauthenticate = async () => {
    const params = await getParams();
    const outcome = await machineLogin(params);
    if (outcome.state !== 'logged_in') {
      logger.warn(`Silent re-login for ${mychartRequest.hostname} failed (${outcome.state}): ${outcome.reason}`);
      return false;
    }
    mychartRequest.adoptStateFrom(outcome.mychartRequest);
    await onRenewed?.(mychartRequest);
    return true;
  };
}
