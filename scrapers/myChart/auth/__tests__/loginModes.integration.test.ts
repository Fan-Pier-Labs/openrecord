// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * machineLogin / humanLogin against the fake-mychart server. marge is seeded to
 * hit 2FA on every password login, which is the one place the modes differ:
 * machine mode must stop there without making the server send a code, human
 * mode must send exactly one and hand back a login that code can finish.
 *
 * "Sent" is read from fake-mychart's outbox, where every SendCode delivers a
 * fresh code instead of texting or emailing it. That is the server's own
 * record, so it holds however the client got there.
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { machineLogin, humanLogin } from '../loginModes';
import { complete2faFlow } from '../login';
import { resetFakeMyChart } from '../../__tests__/fake-mychart/mountMode';
import { readOutbox } from '../../__tests__/fake-mychart/outbox';

const HOST = process.env.FAKE_MYCHART_HOST ?? 'localhost:4000';
const MARGE_TOTP_SECRET = 'JBSWY3DPEHPK3PXP';

const margesCodes = () => readOutbox(HOST, 'marge');

beforeEach(async () => {
  process.env.MYCHART_CLI_TELEMETRY_DISABLED = '1';
  await resetFakeMyChart(HOST);
});

describe('machineLogin', () => {
  it('stops at the 2FA page with needs_human, and no code is sent', async () => {
    const outcome = await machineLogin({ hostname: HOST, username: 'marge', password: 'donuts123', protocol: 'http' });
    expect(outcome.state).toBe('needs_human');
    expect(await margesCodes()).toEqual([]);
  });

  it('gets past 2FA with a stored TOTP secret, and no code is sent', async () => {
    const outcome = await machineLogin({
      hostname: HOST,
      username: 'marge',
      password: 'donuts123',
      totpSecret: MARGE_TOTP_SECRET,
      protocol: 'http',
    });
    expect(outcome.state).toBe('logged_in');
    expect(await margesCodes()).toEqual([]);
  });

  it('signs in an account with no 2FA', async () => {
    const outcome = await machineLogin({ hostname: HOST, username: 'homer', password: 'donuts123', protocol: 'http' });
    expect(outcome.state).toBe('logged_in');
  });

  it('reports a wrong password as failed, not needs_human', async () => {
    const outcome = await machineLogin({ hostname: HOST, username: 'marge', password: 'wrong', protocol: 'http' });
    expect(outcome.state).toBe('failed');
  });
});

describe('humanLogin', () => {
  it('sends exactly one code at the 2FA page, and that code finishes the sign-in', async () => {
    const outcome = await humanLogin({ hostname: HOST, username: 'marge', password: 'donuts123', protocol: 'http' });
    expect(outcome.state).toBe('need_2fa');
    if (outcome.state !== 'need_2fa') return;

    const sent = await margesCodes();
    expect(sent).toHaveLength(1);
    expect(sent[0]!.channel).toBe(outcome.delivery!.method);

    // Read off the "phone", exactly as the patient would type it in.
    const finished = await complete2faFlow({ mychartRequest: outcome.mychartRequest, code: sent[0]!.code });
    expect(finished.state).toBe('logged_in');
  });

  it('uses a stored TOTP secret instead of sending a code', async () => {
    const outcome = await humanLogin({
      hostname: HOST,
      username: 'marge',
      password: 'donuts123',
      totpSecret: MARGE_TOTP_SECRET,
      protocol: 'http',
    });
    expect(outcome.state).toBe('logged_in');
    expect(await margesCodes()).toEqual([]);
  });

  it('reports a wrong password as invalid_login', async () => {
    const outcome = await humanLogin({ hostname: HOST, username: 'marge', password: 'wrong', protocol: 'http' });
    expect(outcome.state).toBe('invalid_login');
  });
});

/**
 * Whose chart the session landed on.
 *
 * Two surfaces answer that, and this suite is about which one answered. The
 * free read takes the page the login already fetched — which pays off only
 * where that page is `/Home`; this server answers `DoLogin` with a minimal
 * `md_home_index` marker page, so here it has nothing to read and says so.
 * `confirmActivePatient` spends two parallel requests on `/ProxySwitch` and
 * `/Home` instead, and those are the surfaces captured from live instances.
 *
 * What matters either way is that an unanswered question reads as null. A
 * caller storing records against a named person has to be able to tell "this
 * is the account holder" from "nobody said".
 */
describe('activePatient', () => {
  it('is all nulls, not a cheerful default, when the login page said nothing', async () => {
    const outcome = await machineLogin({ hostname: HOST, username: 'homer', password: 'donuts123', protocol: 'http' });
    expect(outcome.state).toBe('logged_in');
    if (outcome.state !== 'logged_in') return;

    expect(outcome.activePatient).toEqual({
      isAccountHolder: null,
      recordId: null,
      name: null,
      dob: null,
      mrn: null,
      source: 'login-page',
    });
  });

  it('confirmActivePatient names the account holder on a proxy-capable account', async () => {
    const outcome = await machineLogin({
      hostname: HOST,
      username: 'homer',
      password: 'donuts123',
      protocol: 'http',
      confirmActivePatient: true,
    });
    expect(outcome.state).toBe('logged_in');
    if (outcome.state !== 'logged_in') return;

    // homer can switch into three children's charts, so this is the account
    // where landing on the wrong one would be possible at all.
    expect(outcome.activePatient).toMatchObject({
      isAccountHolder: true,
      name: 'Homer Jay Simpson',
      mrn: '742',
      source: 'confirmed',
    });
    expect(outcome.activePatient.recordId).toBeTruthy();
  });

  it('confirmActivePatient settles the single-record account too, through its 2FA login', async () => {
    const outcome = await machineLogin({
      hostname: HOST,
      username: 'marge',
      password: 'donuts123',
      totpSecret: MARGE_TOTP_SECRET,
      protocol: 'http',
      confirmActivePatient: true,
    });
    expect(outcome.state).toBe('logged_in');
    if (outcome.state !== 'logged_in') return;

    expect(outcome.activePatient).toMatchObject({
      isAccountHolder: true,
      name: 'Marge Bouvier Simpson',
      mrn: '743',
      source: 'confirmed',
    });
  });

  it('humanLogin carries it too, and so does a login finished with a 2FA code', async () => {
    const started = await humanLogin({ hostname: HOST, username: 'marge', password: 'donuts123', protocol: 'http' });
    expect(started.state).toBe('need_2fa');
    if (started.state !== 'need_2fa') return;

    const sent = await margesCodes();
    const finished = await complete2faFlow({ mychartRequest: started.mychartRequest, code: sent[0]!.code });
    expect(finished.state).toBe('logged_in');
    expect(finished.activePatient).toBeDefined();

    const homer = await humanLogin({
      hostname: HOST,
      username: 'homer',
      password: 'donuts123',
      protocol: 'http',
      confirmActivePatient: true,
    });
    expect(homer.state).toBe('logged_in');
    if (homer.state !== 'logged_in') return;
    expect(homer.activePatient.isAccountHolder).toBe(true);
  });
});
