// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The raw envelope is a stored contract. A consumer of `fetch…Raw` keeps it
 * beside the medical record, so a field added to {@link RawRequestRecord}
 * lands in that storage on the next version bump with no change on the
 * consumer's side. These tests pin the key set twice — at compile time, and
 * against records the collector really produces — so adding one is a
 * deliberate act with a changelog line, not an accident.
 */

import { describe, it, expect, afterEach } from 'bun:test';
import { Cookie } from 'tough-cookie';
import { MyChartRequest } from '../myChartRequest';
import { LIBRARY_VERSION, RawCollector, type RawRequestRecord, type RawResponse } from '../rawResponse';
import { sessionStore } from '../sessionStore';
import { version as packageVersion } from '../../../../clients/npm-package/package.json';

/**
 * Every key a record may carry. `satisfies Record<keyof RawRequestRecord, …>`
 * makes `keyof` exhaustive — optional keys included — so adding a field to the
 * interface fails to compile here until it is listed, and renaming or dropping
 * one fails on the leftover property.
 */
const PINNED_KEYS = {
  path: true,
  method: true,
  requestBody: true,
  status: true,
  contentType: true,
  body: true,
  purpose: true,
  failure: true,
} satisfies Record<keyof RawRequestRecord, true>;

const SESSION_COOKIE = 'EPIC-SESSION=super-secret-session-value';
const SET_COOKIE = 'MCSSO=another-secret-value; Path=/; HttpOnly';

/** A collector over a request whose transport is scripted, with a cookie in the jar. */
function scriptedCollector(respond: (url: string, init: RequestInit) => Response) {
  const request = new MyChartRequest('mychart.example.org');
  request.cookieJar.setCookieSync(
    Cookie.parse(`${SESSION_COOKIE}; Path=/`)!,
    'https://mychart.example.org/',
  );
  request.transport = (url, init) => Promise.resolve(respond(url, init));
  return { request, collector: new RawCollector(request) };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Set-Cookie': SET_COOKIE },
  });
}

/** A GET for a token, a POST with a body, and a tolerated failure: all eight keys. */
async function collectEveryShape(): Promise<RawResponse> {
  const { request, collector } = scriptedCollector((url) =>
    url.includes('/Oops')
      ? json({ error: 'nope' }, 500)
      : json({ dataList: [{ name: 'Vegetables' }] }),
  );
  try {
    await collector.send({ path: '/Medications' }, { purpose: 'token' });
    await collector.postJson('/api/medications/GetMedications', 'fake-csrf', { page: 1 });
    await collector.send({ path: '/Oops' }, { tolerateFailure: true });
    return collector.toRaw();
  } finally {
    sessionStore.unregister(request);
  }
}

describe('the RawRequestRecord key set', () => {
  it('is exactly what the contract names, on every record the collector produces', async () => {
    const raw = await collectEveryShape();
    const pinned = Object.keys(PINNED_KEYS);

    expect(raw.requests.length).toBe(3);
    for (const record of raw.requests) {
      expect(Object.keys(record).filter((key) => !pinned.includes(key))).toEqual([]);
    }
    // And the pin isn't vacuous: between them these three records use all of it.
    const seen = new Set(raw.requests.flatMap((record) => Object.keys(record)));
    expect([...seen].sort()).toEqual(pinned.sort());
  });

  it('records no transport credential — not the cookie sent, nor the one set', async () => {
    const raw = await collectEveryShape();
    const serialized = JSON.stringify(raw);

    expect(serialized).not.toContain('super-secret-session-value');
    expect(serialized).not.toContain('another-secret-value');
    expect(serialized.toLowerCase()).not.toContain('cookie');
    expect(serialized).not.toContain('fake-csrf');
  });
});

/** The envelope's own keys, pinned the same way: metadata beside `requests`, never a credential. */
const PINNED_ENVELOPE_KEYS = {
  version: true,
  mychartBuild: true,
  requests: true,
} satisfies Record<keyof RawResponse, true>;

describe('the RawResponse envelope', () => {
  it('says which library release and which MyChart build captured it', async () => {
    const { request, collector } = scriptedCollector(() => json({}));
    request.mychartBuild = 'abc123';
    try {
      await collector.send({ path: '/Medications' });
      const raw = collector.toRaw();
      expect(Object.keys(raw).sort()).toEqual(Object.keys(PINNED_ENVELOPE_KEYS).sort());
      expect(raw.version).toBe(packageVersion);
      expect(LIBRARY_VERSION).toBe(packageVersion);
      expect(raw.mychartBuild).toBe('abc123');
    } finally {
      sessionStore.unregister(request);
    }
  });

  it('leaves mychartBuild out when the session never read one', async () => {
    const { request, collector } = scriptedCollector(() => json({}));
    try {
      await collector.send({ path: '/Medications' });
      expect('mychartBuild' in collector.toRaw()).toBe(false);
    } finally {
      sessionStore.unregister(request);
    }
  });
});

afterEach(() => {
  sessionStore.stopKeepalive();
});
