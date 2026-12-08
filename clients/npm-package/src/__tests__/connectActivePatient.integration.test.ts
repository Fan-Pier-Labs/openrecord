// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Which chart a `MyChartClient.connect*` landed on, against fake-mychart.
 *
 * A login reports only what its own landing page said — there is no second
 * request to settle a null, by design. This server answers `DoLogin` with a
 * minimal `md_home_index` marker page rather than a real `/Home` body, so here
 * there is nothing to read and every field is null. That makes these tests
 * about the plumbing rather than about a populated identity: that the field
 * reaches both the result and the client, that the two are the same object, and
 * that an unanswered question arrives as `null` rather than as a cheerful
 * default. A caller storing records against a named person has to be able to
 * tell "this is the account holder" from "nobody said".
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

const ALL_NULLS = { isAccountHolder: null, recordId: null, name: null, dob: null, mrn: null };

/** Keepalive off everywhere: a live timer would hold the test process open. */
const connect = (user: string) =>
  MyChartClient.connect({ hostname: HOST, protocol: 'http', user, pass: PASS, keepalive: false });

beforeEach(async () => {
  process.env.MYCHART_CLI_TELEMETRY_DISABLED = '1';
  await resetFakeMyChart(HOST);
});

describe('MyChartClient.connect — activePatient', () => {
  it('is all nulls, not a cheerful default, when the login page said nothing', async () => {
    const result = await connect('homer');
    expect(result.state).toBe('connected');
    if (result.state !== 'connected') return;

    expect(result.activePatient).toEqual(ALL_NULLS);
    // The result and the client are two ways to the same answer, so a caller
    // that kept only the client is not worse off.
    expect(result.client.activePatient).toBe(result.activePatient);
    result.client.close();
  });

  it('reaches the client a 2FA login resolves to, which is the only place it can', async () => {
    const result = await connect('marge');
    expect(result.state).toBe('need_2fa');
    if (result.state !== 'need_2fa') return;

    // Read off the "phone", exactly as the patient would type it in.
    const sent = await readOutbox(HOST, 'marge');
    expect(sent).toHaveLength(1);
    const client = await result.complete(sent[0]!.code);

    expect(client.activePatient).toEqual(ALL_NULLS);
    client.close();
  });

  it('reaches it through a TOTP login too', async () => {
    const result = await MyChartClient.connect({
      hostname: HOST,
      protocol: 'http',
      user: 'marge',
      pass: PASS,
      totpSecret: MARGE_TOTP_SECRET,
      keepalive: false,
    });
    expect(result.state).toBe('need_2fa');
    if (result.state !== 'need_2fa') return;

    const client = await result.complete(await MyChartClient.totpCode(MARGE_TOTP_SECRET), { isTOTP: true });
    expect(client.activePatient).toEqual(ALL_NULLS);
    client.close();
  });

  it('reports all nulls for a restored session, which never logged in', async () => {
    const result = await connect('homer');
    expect(result.state).toBe('connected');
    if (result.state !== 'connected') return;

    const revived = await MyChartClient.fromSerialized(await result.client.serialize(), { keepalive: false });
    expect(revived).not.toBeNull();
    expect(revived!.activePatient).toEqual(ALL_NULLS);

    revived!.close();
    result.client.close();
  });

  /**
   * The null is meant to be settled by the caller, not by the login, so the
   * route it is told to take has to exist on the client and has to answer.
   * homer reaches three children's charts, so `/ProxySwitch` lists four
   * records and marks which one is active — the question the login page could
   * not answer here.
   */
  it('leaves the caller a way to settle a null', async () => {
    const result = await connect('homer');
    expect(result.state).toBe('connected');
    if (result.state !== 'connected') return;

    const targets = await result.client.discoverProxyTargets();
    expect(Array.isArray(targets)).toBe(true);
    expect(targets.some((t) => t.selectionKnown && t.isSelected && t.isSelf)).toBe(true);
    result.client.close();
  });
});
