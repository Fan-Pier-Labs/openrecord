// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { beforeAll, describe, expect, it } from 'bun:test';
import { myChartUserPassLogin } from '../../../../scrapers/myChart/auth/login';
import { resetFakeMyChart } from '../fakeMyChart';

const HOST = process.env.FAKE_MYCHART_HOST ?? 'localhost:4000';

async function outbox(username: string): Promise<unknown[]> {
  const res = await fetch(`http://${HOST}/outbox?username=${username}`);
  return ((await res.json()) as { messages: unknown[] }).messages;
}

describe('resetFakeMyChart', () => {
  beforeAll(() => resetFakeMyChart(HOST));

  it('wipes what the server accumulated', async () => {
    const login = await myChartUserPassLogin({ hostname: HOST, user: 'marge', pass: 'donuts123', protocol: 'http' });
    expect(login.state).toBe('need_2fa');
    expect(await outbox('marge')).toHaveLength(1);

    await resetFakeMyChart(HOST);

    expect(await outbox('marge')).toEqual([]);
  }, 20_000);

  it('throws when the server refuses', async () => {
    await expect(resetFakeMyChart(`${HOST}/no-such-prefix`)).rejects.toThrow('Failed to reset the fake MyChart');
  });
});
