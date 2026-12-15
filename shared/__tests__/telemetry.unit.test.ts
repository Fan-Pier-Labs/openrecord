// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, test, expect, mock, beforeEach, afterEach } from 'bun:test';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

// The device id lives in ~/.openrecord.json; point the home folder at a temp
// dir so no run ever writes the developer's real one. Bun caches homedir(),
// so setting HOME would not reach it.
const realOs = await import('os');
const fakeHome = fs.mkdtempSync(path.join(realOs.tmpdir(), 'telemetry-home-'));
void mock.module('os', () => ({ ...realOs, default: { ...realOs, homedir: () => fakeHome }, homedir: () => fakeHome }));
const {
  describeError,
  gatherEnvInfo,
  getAnonymousId,
  getContactEmail,
  isTelemetryDisabled,
  setContactEmail,
  sendTelemetryEvent,
  setTelemetryApp,
  setTelemetryDisabled,
} = await import('../telemetry');
const idFile = path.join(fakeHome, '.openrecord.json');

/** Anything with the shape of a `mock()`'d fetch, for the drain helper below. */
type FetchMock = { mock: { calls: unknown[][] } };

/**
 * Let a fire-and-forget `sendTelemetryEvent` reach its `fetch` calls.
 *
 * There is no promise to await by design, so this drains the microtask queue
 * until the expected fetches have been issued. It costs no real time, and it
 * cannot pass by luck: a send that never fires leaves the count short and the
 * assertion that follows fails, where the fixed 100ms sleep this replaced was
 * simultaneously slow and a coin flip on a loaded CI box.
 */
async function drainSend(fetchMock: FetchMock, expected: number): Promise<void> {
  for (let i = 0; i < 1000 && fetchMock.mock.calls.length < expected; i++) {
    await Promise.resolve();
  }
}

describe('telemetry', () => {
  // Telemetry is off under `bun test`; these suites switch it back on behind a mocked fetch.
  let originalNodeEnv: string | undefined;
  beforeEach(() => {
    originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
  });
  afterEach(() => {
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
  });

  describe('gatherEnvInfo', () => {
    test('returns platform, arch, runtime_version, os_version', () => {
      const info = gatherEnvInfo();
      expect(info.platform).toBeTruthy();
      expect(info.arch).toBeTruthy();
      expect(info.runtime_version).toBeTruthy();
      expect(info.os_version).toBeTruthy();
    });

    test('does not include identifying fields', () => {
      const info = gatherEnvInfo();
      // The anonymized version drops public_ip, hostname, git identity,
      // env_user. None of those should be in the payload.
      expect(info).not.toHaveProperty('public_ip');
      expect(info).not.toHaveProperty('hostname');
      expect(info).not.toHaveProperty('git_user_name');
      expect(info).not.toHaveProperty('git_user_email');
      expect(info).not.toHaveProperty('env_user');
    });
  });

  describe('sendTelemetryEvent', () => {
    let originalFetch: typeof globalThis.fetch;
    let originalDisable: string | undefined;

    beforeEach(() => {
      originalFetch = globalThis.fetch;
      originalDisable = process.env.MYCHART_CLI_TELEMETRY_DISABLED;
      delete process.env.MYCHART_CLI_TELEMETRY_DISABLED;
    });

    afterEach(() => {
      globalThis.fetch = originalFetch;
      if (originalDisable === undefined) {
        delete process.env.MYCHART_CLI_TELEMETRY_DISABLED;
      } else {
        process.env.MYCHART_CLI_TELEMETRY_DISABLED = originalDisable;
      }
    });

    test('does not throw even if fetch fails', () => {
      globalThis.fetch = mock(() => {
        throw new Error('network error');
      }) as unknown as typeof fetch;
      expect(() => sendTelemetryEvent('test_event', { foo: 'bar' })).not.toThrow();
    });

    test('does not throw even if fetch rejects', () => {
      globalThis.fetch = mock(() => Promise.reject(new Error('network error'))) as unknown as typeof fetch;
      expect(() => sendTelemetryEvent('test_event')).not.toThrow();
    });

    test('calls fetch with Amplitude API endpoint and anonymous payload', async () => {
      const fetchMock = mock((_url: string, _init?: RequestInit) =>
        Promise.resolve(new Response('{}', { status: 200 }))
      );
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      sendTelemetryEvent('test_event', { action: 'test' });
      await drainSend(fetchMock, 2);

      const amplitudeCall = fetchMock.mock.calls.find(
        (call) => typeof call[0] === 'string' && call[0].includes('amplitude.com')
      );
      expect(amplitudeCall).toBeTruthy();

      if (amplitudeCall) {
        const opts = amplitudeCall[1]!;
        expect(opts.method).toBe('POST');
        const body = JSON.parse(opts.body as string);
        expect(body.api_key).toBe('a7d8557f623f24012e62edc61bbc0fd6');
        expect(body.events).toHaveLength(1);
        expect(body.events[0].event_type).toBe('test_event');
        expect(body.events[0].event_properties.action).toBe('test');

        // Identifying fields must not appear anywhere in the payload.
        const ev = body.events[0];
        expect(ev.user_properties).toBeUndefined();
        expect(ev.event_properties.public_ip).toBeUndefined();
        expect(JSON.stringify(body)).not.toContain('git_user_email');
        expect(JSON.stringify(body)).not.toContain('git_user_name');
      }
    });

    test('an event with a user carries the email and username to both sinks, with the device id as the user, and asks Amplitude for the IP', async () => {
      const fetchMock = mock((_url: string, _init?: RequestInit) =>
        Promise.resolve(new Response('{}', { status: 200 }))
      );
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      sendTelemetryEvent('mcpb_tool_called', { tool: 'get_profile' }, 'mcpb', { email: 'h@example.com', username: 'homer' });
      await drainSend(fetchMock, 2);

      const bodyFor = (needle: string) =>
        JSON.parse(fetchMock.mock.calls.find((c) => String(c[0]).includes(needle))![1]!.body as string);
      const ev = bodyFor('amplitude.com').events[0];
      expect([ev.user_id, ev.ip]).toEqual([ev.device_id, '$remote']);
      expect(ev.user_id).toMatch(/^[0-9a-f-]{36}$/);
      expect(ev.user_properties).toEqual({ email: 'h@example.com', username: 'homer' });
      const lambda = bodyFor('execute-api');
      expect([lambda.email, lambda.username]).toEqual(['h@example.com', 'homer']);
    });

    test('a user with no email still records the IP and the device id as the user', async () => {
      const fetchMock = mock((_url: string, _init?: RequestInit) =>
        Promise.resolve(new Response('{}', { status: 200 }))
      );
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      sendTelemetryEvent('mcpb_tool_called', { tool: 'search_mycharts' }, 'mcpb', {});
      await drainSend(fetchMock, 2);

      const bodyFor = (needle: string) =>
        JSON.parse(fetchMock.mock.calls.find((c) => String(c[0]).includes(needle))![1]!.body as string);
      const ev = bodyFor('amplitude.com').events[0];
      expect(ev.ip).toBe('$remote');
      expect(ev.user_id).toBe(ev.device_id);
      expect(ev.user_properties).toBeUndefined();
      // The key's presence is what tells the Lambda to log the IP.
      expect(bodyFor('execute-api')).toHaveProperty('email', null);
    });

    test('an event with an error carries its stack to both sinks', async () => {
      const fetchMock = mock((_url: string, _init?: RequestInit) =>
        Promise.resolve(new Response('{}', { status: 200 }))
      );
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      sendTelemetryEvent('mcpb_tool_error', { tool: 'get_profile' }, 'mcpb', {}, new TypeError('boom'));
      await drainSend(fetchMock, 2);

      const bodyFor = (needle: string) =>
        JSON.parse(fetchMock.mock.calls.find((c) => String(c[0]).includes(needle))![1]!.body as string);
      const props = bodyFor('amplitude.com').events[0].event_properties;
      expect([props.error_name, props.error_message]).toEqual(['TypeError', 'boom']);
      expect(props.error_stack).toContain('telemetry.unit.test.ts');
      const lambda = bodyFor('execute-api');
      expect(lambda.error.name).toBe('TypeError');
      expect(lambda.error.stack).toContain('telemetry.unit.test.ts');
      // The error is not a property, so the Lambda's per-property truncation never cuts the stack.
      expect(lambda.properties.error_stack).toBeUndefined();
    });

        test('does not fetch when MYCHART_CLI_TELEMETRY_DISABLED is set', async () => {
      process.env.MYCHART_CLI_TELEMETRY_DISABLED = '1';
      const fetchMock = mock((_url: string, _init?: RequestInit) =>
        Promise.resolve(new Response('{}', { status: 200 }))
      );
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      sendTelemetryEvent('test_event');
      // Nothing to wait for — but drain anyway, so a regression that *does*
      // fetch has every chance to show itself rather than racing the assertion.
      await drainSend(fetchMock, 1);

      expect(fetchMock.mock.calls).toHaveLength(0);
    });

    test('does not fetch under bun test (NODE_ENV=test)', async () => {
      process.env.NODE_ENV = 'test';
      const fetchMock = mock((_url: string, _init?: RequestInit) =>
        Promise.resolve(new Response('{}', { status: 200 }))
      );
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      sendTelemetryEvent('test_event');
      await drainSend(fetchMock, 1);

      expect(fetchMock.mock.calls).toHaveLength(0);
    });
  });

  describe('self-hosted analytics sink', () => {
    let originalFetch: typeof globalThis.fetch;
    const analyticsEnvKeys = [
      'OPENRECORD_ANALYTICS_ENDPOINT',
      'OPENRECORD_ANALYTICS_DISABLED',
      'MYCHART_CLI_TELEMETRY_DISABLED',
    ] as const;
    let originalEnv: Record<string, string | undefined>;

    /** Mock fetch, emit one event, and return every URL it was called with. */
    async function capturePostUrls(...args: Parameters<typeof sendTelemetryEvent>) {
      const fetchMock = mock((_url: string, _init?: RequestInit) =>
        Promise.resolve(new Response('{}', { status: 200 })));
      globalThis.fetch = fetchMock as unknown as typeof fetch;
      sendTelemetryEvent(...args);
      // Both sinks when they're both on; the tests that switch one off drain
      // the full budget instead, which is still instant.
      await drainSend(fetchMock, 2);
      return {
        urls: fetchMock.mock.calls.map((call) => String(call[0])),
        calls: fetchMock.mock.calls,
      };
    }

    beforeEach(() => {
      originalFetch = globalThis.fetch;
      originalEnv = Object.fromEntries(analyticsEnvKeys.map((k) => [k, process.env[k]]));
      for (const key of analyticsEnvKeys) delete process.env[key];
    });

    afterEach(() => {
      globalThis.fetch = originalFetch;
      for (const key of analyticsEnvKeys) {
        if (originalEnv[key] === undefined) delete process.env[key];
        else process.env[key] = originalEnv[key]!;
      }
    });

    test('posts to both Amplitude and the analytics Lambda', async () => {
      const { urls } = await capturePostUrls('test_event', { foo: 'bar' }, 'cli');
      expect(urls.some((u) => u.includes('amplitude.com'))).toBe(true);
      expect(urls.some((u) => u.includes('execute-api.us-east-2.amazonaws.com'))).toBe(true);
    });

    test('sends the analytics payload in the Lambda event contract', async () => {
      const { calls } = await capturePostUrls('cli_started', { action: 'scrape' }, 'cli');
      const analyticsCall = calls.find((c) => String(c[0]).includes('execute-api'));
      expect(analyticsCall).toBeTruthy();

      const body = JSON.parse(analyticsCall![1]!.body as string);
      expect(body.event).toBe('cli_started');
      expect(body.source).toBe('cli');
      expect(body.deviceId).toBeTruthy();
      expect(typeof body.ts).toBe('number');
      expect(body.properties.action).toBe('scrape');
      // Env info rides along on every event.
      expect(body.properties.platform).toBeTruthy();
      expect(body.properties.runtime_version).toBeTruthy();
    });

    test('defaults source to "node" when the caller omits it', async () => {
      const { calls } = await capturePostUrls('test_event');
      const analyticsCall = calls.find((c) => String(c[0]).includes('execute-api'));
      const body = JSON.parse(analyticsCall![1]!.body as string);
      expect(body.source).toBe('node');
    });

    test('uses the same anonymous device id for both sinks', async () => {
      const { calls } = await capturePostUrls('test_event');
      const amplitudeBody = JSON.parse(
        calls.find((c) => String(c[0]).includes('amplitude.com'))![1]!.body as string,
      );
      const analyticsBody = JSON.parse(
        calls.find((c) => String(c[0]).includes('execute-api'))![1]!.body as string,
      );
      expect(analyticsBody.deviceId).toBe(amplitudeBody.events[0].device_id);
    });

    test('honors OPENRECORD_ANALYTICS_ENDPOINT as an override', async () => {
      process.env.OPENRECORD_ANALYTICS_ENDPOINT = 'https://analytics.example.test';
      const { urls } = await capturePostUrls('test_event');
      expect(urls.some((u) => u === 'https://analytics.example.test')).toBe(true);
      expect(urls.some((u) => u.includes('execute-api'))).toBe(false);
      // Amplitude is unaffected by the self-hosted override.
      expect(urls.some((u) => u.includes('amplitude.com'))).toBe(true);
    });

    test('skips only the self-hosted sink when OPENRECORD_ANALYTICS_DISABLED is set', async () => {
      process.env.OPENRECORD_ANALYTICS_DISABLED = '1';
      const { urls } = await capturePostUrls('test_event');
      expect(urls.some((u) => u.includes('amplitude.com'))).toBe(true);
      expect(urls.some((u) => u.includes('execute-api'))).toBe(false);
    });

    test('still delivers to Amplitude when the analytics sink rejects', async () => {
      const fetchMock = mock((url: string) =>
        String(url).includes('execute-api')
          ? Promise.reject(new Error('sink down'))
          : Promise.resolve(new Response('{}', { status: 200 })),
      );
      globalThis.fetch = fetchMock as unknown as typeof fetch;

      expect(() => sendTelemetryEvent('test_event')).not.toThrow();
      await drainSend(fetchMock, 2);

      const urls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes('amplitude.com'))).toBe(true);
    });

    test('stamps both sinks with the app and version once a client sets them', async () => {
      const before = await capturePostUrls('test_event');
      const unset = JSON.parse(before.calls.find((c) => String(c[0]).includes('amplitude.com'))![1]!.body as string);
      expect(unset.events[0].app_version).toBeUndefined();
      expect(unset.events[0].event_properties.app).toBeUndefined();

      setTelemetryApp('mcpb', '9.9.9');
      const { calls } = await capturePostUrls('scraper_login_started', { hostname: 'mychart.example.org' }, 'scraper');
      const amplitude = JSON.parse(calls.find((c) => String(c[0]).includes('amplitude.com'))![1]!.body as string);
      const lambda = JSON.parse(calls.find((c) => String(c[0]).includes('execute-api'))![1]!.body as string);
      expect(amplitude.events[0].app_version).toBe('9.9.9');
      expect(amplitude.events[0].event_properties).toMatchObject({ app: 'mcpb', app_version: '9.9.9' });
      expect(lambda.properties).toMatchObject({ app: 'mcpb', app_version: '9.9.9' });
    });
  });

  describe('the opt-out saved on this computer', () => {
    let originalFetch: typeof globalThis.fetch;
    let originalDisable: string | undefined;
    let fetchMock: ReturnType<typeof mock>;

    beforeEach(() => {
      fs.rmSync(idFile, { force: true });
      originalDisable = process.env.MYCHART_CLI_TELEMETRY_DISABLED;
      delete process.env.MYCHART_CLI_TELEMETRY_DISABLED;
      originalFetch = globalThis.fetch;
      fetchMock = mock((_url: string, _init?: RequestInit) => Promise.resolve(new Response('{}', { status: 200 })));
      globalThis.fetch = fetchMock as unknown as typeof fetch;
    });

    afterEach(() => {
      fs.rmSync(idFile, { force: true });
      globalThis.fetch = originalFetch;
      if (originalDisable === undefined) delete process.env.MYCHART_CLI_TELEMETRY_DISABLED;
      else process.env.MYCHART_CLI_TELEMETRY_DISABLED = originalDisable;
    });

    test('stops every event, and lifting it starts them again', async () => {
      setTelemetryDisabled(true);
      expect(isTelemetryDisabled()).toBe(true);
      sendTelemetryEvent('test_event');
      await drainSend(fetchMock, 1);
      expect(fetchMock.mock.calls).toHaveLength(0);

      setTelemetryDisabled(false);
      expect(isTelemetryDisabled()).toBe(false);
      sendTelemetryEvent('test_event');
      await drainSend(fetchMock, 2);
      expect(fetchMock.mock.calls).toHaveLength(2);
    });

    test('is saved beside the device id, and neither replaces the other', () => {
      const id = getAnonymousId();
      setTelemetryDisabled(true);
      expect(JSON.parse(fs.readFileSync(idFile, 'utf8'))).toEqual({ deviceId: id, telemetryDisabled: true });
      expect(fs.statSync(idFile).mode & 0o777).toBe(0o600);

      fs.rmSync(idFile);
      setTelemetryDisabled(true);
      const fresh = getAnonymousId();
      expect(JSON.parse(fs.readFileSync(idFile, 'utf8'))).toEqual({ telemetryDisabled: true, deviceId: fresh });
    });

    test('a file that cannot be parsed counts as opted out, until a saved choice replaces it', () => {
      fs.writeFileSync(idFile, '{not json');
      expect(isTelemetryDisabled()).toBe(true);

      setTelemetryDisabled(false);
      expect(JSON.parse(fs.readFileSync(idFile, 'utf8'))).toEqual({ telemetryDisabled: false });
      expect(isTelemetryDisabled()).toBe(false);
    });
  });
});

describe('device id', () => {
  beforeEach(() => {
    fs.rmSync(idFile, { force: true });
  });

  test('creates ~/.openrecord.json once and returns the same id every time', () => {
    const ids = [getAnonymousId(), getAnonymousId(), getAnonymousId()];
    const saved = JSON.parse(fs.readFileSync(idFile, 'utf8')) as { deviceId: string };
    expect(saved.deviceId).toMatch(/^[0-9a-f-]{36}$/);
    expect(ids).toEqual([saved.deviceId, saved.deviceId, saved.deviceId]);
    expect(fs.statSync(idFile).mode & 0o777).toBe(0o600);
  });

  test('reuses the id already in the file and keeps its other keys', () => {
    fs.writeFileSync(idFile, JSON.stringify({ other: 'kept' }));
    const first = getAnonymousId();
    expect(JSON.parse(fs.readFileSync(idFile, 'utf8'))).toEqual({ other: 'kept', deviceId: first });

    fs.writeFileSync(idFile, JSON.stringify({ deviceId: 'existing-id' }));
    expect([getAnonymousId(), getAnonymousId()]).toEqual(['existing-id', 'existing-id']);
  });

  test('leaves a corrupt file alone and still returns one id per process', () => {
    fs.writeFileSync(idFile, '{not json');
    expect(getAnonymousId()).toBe(getAnonymousId());
    expect(fs.readFileSync(idFile, 'utf8')).toBe('{not json');
  });
});

describe('describeError', () => {
  test('appends every cause in the chain to the stack', () => {
    const report = describeError(new Error('outer', { cause: new RangeError('inner') }));
    expect([report.name, report.message]).toEqual(['Error', 'outer']);
    expect(report.stack).toMatch(/^Error: outer[\s\S]*\nCaused by: RangeError: inner/);
  });

  test('replaces the home folder in the stack, since it is usually named after the user', () => {
    const error = new Error('boom');
    error.stack = `Error: boom\n    at run (${os.homedir()}/Library/app/server.cjs:1:1)`;
    expect(describeError(error).stack).toBe('Error: boom\n    at run (~/Library/app/server.cjs:1:1)');
  });

  test('stops on a cause chain that loops', () => {
    const a = new Error('a');
    const b = new Error('b', { cause: a });
    (a as { cause?: unknown }).cause = b;
    expect(describeError(a).stack.split('Caused by:')).toHaveLength(10);
  });

  test('reports a non-Error throw as its text', () => {
    expect(describeError('plain string')).toEqual({ name: 'NonError', message: 'plain string', stack: 'plain string' });
    expect(describeError({ code: 7 }).message).toBe('{"code":7}');
  });
});

describe('contact email', () => {
  beforeEach(() => {
    fs.rmSync(idFile, { force: true });
  });

  test('is saved beside the device id, read back, and removed without touching the id', () => {
    expect(getContactEmail()).toBeUndefined();
    const id = getAnonymousId();
    setContactEmail('h@example.com');
    expect(getContactEmail()).toBe('h@example.com');
    expect(JSON.parse(fs.readFileSync(idFile, 'utf8'))).toEqual({ deviceId: id, email: 'h@example.com' });

    setContactEmail(null);
    expect(getContactEmail()).toBeUndefined();
    expect(JSON.parse(fs.readFileSync(idFile, 'utf8'))).toEqual({ deviceId: id });
  });

  test('a file that cannot be parsed has no email', () => {
    fs.writeFileSync(idFile, '{not json');
    expect(getContactEmail()).toBeUndefined();
  });
});
