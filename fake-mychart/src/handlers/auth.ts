// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { NextResponse } from 'next/server';
import {
  createSession, sessionCookieHeader, acceptTerms, getSessionUsername,
} from '@/lib/session';
import {
  loginPage, loginPageControllerJs, doLoginSuccess, doLoginNeed2FA, doLoginFailed,
  secondaryValidationPage, termsConditionsPage,
} from '@/lib/html';
import { findUser, findUserByPasskey, state } from '@/lib/state';
import { getRequireTerms } from '@/lib/terms';
import { verifyTotpCode } from '@/lib/totp';
import { channelFromSendCodeBody, deliverCode, wasSentTo } from '@/lib/outbox';
import { parseSignCount, verifyPasskeyAssertion } from '@/lib/webauthn';
import { consumeLoginChallenge, issueLoginChallenge } from '@/lib/passkeyChallenge';
import { publicProtocolAndHost } from '@/lib/publicUrl';
import { html, json, redirectTo } from './respond';
import { acceptAny } from './guards';
import { currentUser } from './records';
import { pattern, prefix, type ExactRoutes, type PatternRoute } from './types';

// ─── GET ────────────────────────────────────────────────────────────
// The whole login flow is served before the session gate, so these live in the
// route's public group.

export const authGet: ExactRoutes = {
  'authentication/login': () => html(loginPage()),
  'authentication/secondaryvalidation': () => html(secondaryValidationPage()),
  'authentication/termsconditions': () => html(termsConditionsPage()),
};

export const authGetPatterns: readonly PatternRoute[] = [
  pattern('*loginpagecontroller.min.js*', lower => lower.includes('loginpagecontroller.min.js'), () =>
    new NextResponse(loginPageControllerJs(), { headers: { 'Content-Type': 'application/javascript' } })),
  prefix('bundles/core-4-header', () =>
    new NextResponse('', { headers: { 'Content-Type': 'application/javascript' } })),
  prefix('authentication/secondaryvalidation/getsmsconsentstrings', () => html('OK')),
];

// ─── POST ───────────────────────────────────────────────────────────

export const authPost: ExactRoutes = {
  'authentication/login/dologin': async ({ request }) => {
    const body = await request.text();
    const searchParams = new URLSearchParams(body);
    const loginInfoRaw = searchParams.get('LoginInfo');

    if (!loginInfoRaw) {
      return html(doLoginFailed());
    }

    try {
      const loginInfo = JSON.parse(loginInfoRaw);

      // Handle passkey login (Type: "PasskeyLogin")
      if (loginInfo.Type === 'PasskeyLogin') {
        const creds = loginInfo.Credentials;
        const matchedUser = findUserByPasskey(creds.rawId);
        if (matchedUser || acceptAny()) {
          const pk = matchedUser?.passkeys.find(p => p.rawId === creds.rawId);
          if (pk) {
            // Verify the assertion against the key `CreatePasskey` stored,
            // before the counter check (`src/lib/webauthn.ts` does the work).
            //
            // **Every refusal answers the same page a replayed counter gets.**
            // What a real instance answers for a bad signature has not been
            // observed — not on the 9 instances probed nor the one real
            // account — so there is nothing to model, and inventing a distinct
            // surface would hand clients a contract no instance was seen to
            // have. If one is ever captured, this is where it goes.
            //
            // `FAKE_MYCHART_ACCEPT_ANY` does not loosen this, for the same
            // reason it doesn't loosen TOTP code validation: it widens
            // credential lookup, and the signature is the one genuinely
            // computational step. A credential no account holds has no stored
            // key, so that knob's own path (no `pk`) still logs in unverified
            // — there is nothing there to check against.
            const { protocol, host } = publicProtocolAndHost(request);
            const failure = await verifyPasskeyAssertion({
              assertion: creds.authenticatorAssertion,
              publicKey: pk.publicKey ?? undefined,
              expectedOrigin: `${protocol}://${host}`,
              // The RP id is the origin's hostname, port excluded: both
              // `GetPasskeyGetParams` and `GenerateCreateRequest` send an
              // empty `RpId`/`rp.id`, which tells the authenticator to derive
              // it that way.
              expectedRpId: host.split(':')[0] ?? host,
              acceptChallenge: consumeLoginChallenge,
            });
            if (failure) {
              return html(doLoginFailed());
            }
            // Enforce the WebAuthn signature-counter rule like real MyChart.
            // Per WebAuthn §6.1.1: when the counter is in use (presented or
            // stored value is non-zero) each assertion must present a counter
            // strictly greater than the last one accepted — otherwise the
            // credential is replayed/stale/cloned and we reject it. When both
            // are 0 the authenticator doesn't implement a counter (e.g. some
            // platform authenticators), so we accept without enforcing. The
            // counter lives at byte offset 33 (after the 32-byte rpIdHash + 1
            // flags byte) of authenticatorData, big-endian.
            const presented = parseSignCount(creds.authenticatorAssertion?.authenticatorData);
            const usesCounter = (presented ?? 0) !== 0 || pk.signCount !== 0;
            if (usesCounter && (presented === null || presented <= pk.signCount)) {
              return html(doLoginFailed());
            }
            pk.signCount = Math.max(pk.signCount, presented ?? 0);
            pk.lastUsedInstant = new Date().toISOString();
          }
          const sessionId = createSession(matchedUser?.username ?? null);
          const response = getRequireTerms()
            ? html(termsConditionsPage())
            : html(doLoginSuccess());
          response.headers.set('Set-Cookie', sessionCookieHeader(sessionId));
          return response;
        }
        return html(doLoginFailed());
      }

      const creds = loginInfo.Credentials;
      // Support both Username and LoginIdentifier
      const userB64 = creds.Username || creds.LoginIdentifier || '';
      const passB64 = creds.Password || '';

      let user: string, pass: string;
      try {
        user = atob(userB64);
        pass = atob(passB64);
      } catch {
        return html(doLoginFailed());
      }

      const matchedUser = findUser(user);
      const validCreds = acceptAny()
        ? matchedUser ?? state.users.homer
        : (matchedUser && matchedUser.password === pass ? matchedUser : null);

      if (!validCreds) {
        return html(doLoginFailed());
      }

      // 2FA is required when the user is seeded to require it (e.g. marge)
      // or when the env-var override is set. Toggling totpEnabled at runtime
      // does NOT change login behavior — the CLI's --set-up-totp /
      // --disable-totp round-trip keeps working with username+password.
      const envRequire2fa = process.env.FAKE_MYCHART_REQUIRE_2FA === 'true';
      const require2fa = validCreds.requires2faAtLogin || envRequire2fa;
      if (require2fa) {
        // Create a session bound to the user so the subsequent /Validate call
        // knows whose TOTP profile to consult, but the front-end treats it
        // as un-authenticated until 2FA succeeds.
        const sessionId = createSession(validCreds.username);
        const response = html(doLoginNeed2FA());
        response.headers.set('Set-Cookie', sessionCookieHeader(sessionId));
        return response;
      }

      // Successful login without 2FA — create session and set cookie
      const sessionId = createSession(validCreds.username);
      // If terms are required, return the T&C page instead of the home page
      const response = getRequireTerms()
        ? html(termsConditionsPage())
        : html(doLoginSuccess());
      response.headers.set('Set-Cookie', sessionCookieHeader(sessionId));
      return response;

    } catch {
      return html(doLoginFailed());
    }
  },

  // ── Terms & Conditions acceptance ──────────────────────────────
  'authentication/termsconditions': ({ request }) => {
    acceptTerms(request.headers.get('cookie'));
    // Redirect to home after accepting
    return redirectTo(request, '/Home');
  },
};

export const authPostPatterns: readonly PatternRoute[] = [
  // ── 2FA ────────────────────────────────────────────────────────
  // Real MyChart answers SendCode with JSON carrying `Success` — a parameter
  // shape the instance doesn't take comes back `Success: false` (seen on
  // bilh.org, commit f00286da). Clients stop trying delivery formats at the
  // first `Success: true`, so an HTML answer here made every sign-in post
  // SendCode three times. The masked contact is read off the 2FA page, not this.
  // The code itself goes to the outbox (GET /outbox), standing in for the
  // patient's phone or inbox.
  prefix('authentication/secondaryvalidation/sendcode', async ({ request }) => {
    const channel = channelFromSendCodeBody(await request.text());
    deliverCode(getSessionUsername(request.headers.get('cookie')), channel);
    return json({ Success: true });
  }),

  prefix('authentication/secondaryvalidation/validate', async ({ request }) => {
    const body = await request.text();
    const submittedCode = new URLSearchParams(body).get('TwoFactorCode') ?? '';
    // Real MyChart validates a real TOTP code against the account's enrolled
    // secret, so a live code for the user's stored secret (marge seeds
    // JBSWY3DPEHPK3PXP) is accepted alongside the fixed test code — that's
    // what lets a client's silent re-login (stored TOTP secret → generated
    // code) be exercised end to end.
    const userSecret = currentUser(request)?.totpSecret ?? null;
    const totpValid = !!userSecret && verifyTotpCode(userSecret, submittedCode);
    const deliveredCode = wasSentTo(getSessionUsername(request.headers.get('cookie')), submittedCode);
    if (submittedCode === '123456' || acceptAny() || totpValid || deliveredCode) {
      // Preserve the username from the pending session so the post-2FA
      // session continues to know who's logged in (matters for per-user
      // TOTP/passkey state).
      const username = getSessionUsername(request.headers.get('cookie'));
      const sessionId = createSession(username);
      const response = json({ Success: true });
      response.headers.set('Set-Cookie', sessionCookieHeader(sessionId));
      return response;
    }
    return json({ Success: false, TwoFactorCodeFailReason: 'codewrong' });
  }),

  // ── Passkey Login Challenge ───────────────────────────────────
  // Returns the union of all registered passkeys across users so the client
  // can present any one of them; we identify the user during DoLogin by
  // looking up the chosen credential's rawId.
  prefix('authentication/login/getpasskeygetparams', () => {
    // Held, not discarded: `DoLogin` refuses an assertion over a challenge
    // this server didn't issue, and spends it so it can't be replayed.
    const challenge = issueLoginChallenge();
    const allPasskeys = Object.values(state.users).flatMap(u => u.passkeys);
    return json({
      Success: true,
      PasskeyGetParams: {
        Attestation: 'none',
        Challenge: challenge,
        RpId: '',
        Timeout: 60000,
        UserVerification: 'preferred',
        ExpirationInstantIso: `/Date(${Date.now() + 60000})/`,
        AllowCredentials: allPasskeys.map(pk => ({ id: pk.rawId, type: 'public-key' })),
      },
    });
  }),
];
