// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Which chart a `MyChartClient.connect*` landed on, against fake-mychart.
 *
 * Two surfaces can answer that, and this suite is about which one answered.
 * The free read takes the page the login already fetched — which only pays off
 * where that page is `/Home`, and this server answers `DoLogin` with a minimal
 * `md_home_index` marker page, so here the free read has nothing to look at and
 * says so in nulls. `confirmActivePatient` asks `/ProxySwitch` instead — the
 * surface captured from a live instance — plus `/Home` for the print header the
 * free read never got. The fake is faithful on both counts; the honest
 * assertion is that only the confirmed path names anybody.
 *
 * homer is the account where landing on the wrong record is possible at all —
 * he can switch into three children's charts. marge holds a single record and
 * hits 2FA on every password login, which is the only way to reach the
 * `need_2fa` branch, where `complete()` resolves to the client rather than to a
 * result object and so has nowhere but the client to put the identity.
 */

import { describe, it, expect, beforeEach } from 'bun:test';
import { MyChartClient } from '../client';
import { resetFakeMyChart } from '../../../../scrapers/myChart/__tests__/fake-mychart/mountMode';
import { readOutbox } from '../../../../scrapers/myChart/__tests__/fake-mychart/outbox';

const HOST = process.env.FAKE_MYCHART_HOST ?? 'localhost:4000';
const PASS = 'donuts123';
const MARGE_TOTP_SECRET = 'JBSWY3DPEHPK3PXP';

/** Keepalive off everywhere: a live timer would hold the test process open. */
const connect = (user: string, confirmActivePatient?: boolean) =>
  MyChartClient.connect({ hostname: HOST, protocol: 'http', user, pass: PASS, keepalive: false, confirmActivePatient });

beforeEach(async () => {
  process.env.MYCHART_CLI_TELEMETRY_DISABLED = '1';
  await resetFakeMyChart(HOST);
});

describe('MyChartClient.connect — activePatient', () => {
  it('is all nulls, not a cheerful default, when the login page said nothing', async () => {
    const result = await connect('homer');
    expect(result.state).toBe('connected');
    if (result.state !== 'connected') return;

    expect(result.activePatient).toEqual({
      isAccountHolder: null,
      recordId: null,
      name: null,
      dob: null,
      mrn: null,
      source: 'login-page',
    });
    // The result and the client are two ways to the same answer, so a caller
    // that kept only the client is not worse off.
    expect(result.client.activePatient).toBe(result.activePatient);
    result.client.close();
  });

  it('confirmActivePatient names the account holder on a proxy-capable account', async () => {
    const result = await connect('homer', true);
    expect(result.state).toBe('connected');
    if (result.state !== 'connected') return;

    expect(result.activePatient).toMatchObject({
      isAccountHolder: true,
      name: 'Homer Jay Simpson',
      mrn: '742',
      source: 'confirmed',
    });
    expect(result.activePatient.recordId).toBeTruthy();
    expect(result.client.activePatient).toBe(result.activePatient);
    result.client.close();
  });

  it('settles the single-record account through its 2FA login, on the client complete() returns', async () => {
    const result = await connect('marge', true);
    expect(result.state).toBe('need_2fa');
    if (result.state !== 'need_2fa') return;

    // Read off the "phone", exactly as the patient would type it in.
    const sent = await readOutbox(HOST, 'marge');
    expect(sent).toHaveLength(1);
    const client = await result.complete(sent[0]!.code);

    expect(client.activePatient).toMatchObject({
      isAccountHolder: true,
      name: 'Marge Bouvier Simpson',
      mrn: '743',
      source: 'confirmed',
    });
    client.close();
  });

  it('leaves the 2FA path honest about knowing nothing when confirmation was not asked for', async () => {
    const result = await connect('marge');
    expect(result.state).toBe('need_2fa');
    if (result.state !== 'need_2fa') return;

    const sent = await readOutbox(HOST, 'marge');
    const client = await result.complete(sent[0]!.code);

    expect(client.activePatient.isAccountHolder).toBeNull();
    expect(client.activePatient.source).toBe('login-page');
    client.close();
  });

  it('carries the option into a TOTP connect that never reaches need_2fa', async () => {
    const result = await MyChartClient.connect({
      hostname: HOST,
      protocol: 'http',
      user: 'marge',
      pass: PASS,
      totpSecret: MARGE_TOTP_SECRET,
      keepalive: false,
      confirmActivePatient: true,
    });
    expect(result.state).toBe('need_2fa');
    if (result.state !== 'need_2fa') return;

    const client = await result.complete(await MyChartClient.totpCode(MARGE_TOTP_SECRET), { isTOTP: true });
    expect(client.activePatient).toMatchObject({ isAccountHolder: true, source: 'confirmed' });
    client.close();
  });

  it('reports all nulls for a restored session, which never logged in', async () => {
    const result = await connect('homer', true);
    expect(result.state).toBe('connected');
    if (result.state !== 'connected') return;

    const revived = await MyChartClient.fromSerialized(await result.client.serialize(), { keepalive: false });
    expect(revived).not.toBeNull();
    expect(revived!.activePatient.isAccountHolder).toBeNull();
    expect(revived!.activePatient.name).toBeNull();

    revived!.close();
    result.client.close();
  });
});
