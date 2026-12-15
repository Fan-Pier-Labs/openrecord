// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Anonymous usage telemetry, modelled after Next.js / Vercel CLI:
 *
 * - One stable random UUID per computer, stored as `deviceId` in
 *   `~/.openrecord.json` and shared by the CLI and the MCPB. Never derived
 *   from identifying information.
 * - Event payload is event name + properties + OS platform/arch +
 *   runtime version. No OS hostname, no git config.
 * - An event sent with a `user` (the MCPB's per-tool-call event) is NOT
 *   anonymous: it carries the MyChart username, the email the user typed
 *   into setup if they gave one (never one read from their chart), and asks
 *   Amplitude to record the request's IP address. Its Amplitude user id is
 *   the `deviceId`.
 * - Opt out by setting `MYCHART_CLI_TELEMETRY_DISABLED` to any
 *   truthy value, or with `telemetryDisabled: true` in `~/.openrecord.json`,
 *   which is what the MCPB's `set_telemetry` tool writes.
 *
 * Every event fans out to two independent sinks:
 *   1. Amplitude (product analytics UI)
 *   2. our own analytics Lambda, which writes to CloudWatch Logs
 *      (repo: Fan-Pier-Labs/openrecord-analytics)
 * Both are best-effort; a failure in one never affects the other.
 *
 * Fire-and-forget. Never throws, never blocks the caller.
 */

import * as os from 'os';
import * as path from 'path';
import * as fs from 'fs';
import { randomUUID } from 'crypto';
import { myChartErrorCode, type MyChartErrorCode } from './errorCodes';

const AMPLITUDE_API_KEY = 'a7d8557f623f24012e62edc61bbc0fd6';
const AMPLITUDE_HTTP_API = 'https://api2.amplitude.com/2/httpapi';

/**
 * Self-hosted analytics sink (API Gateway → Lambda → CloudWatch Logs).
 * Redirect it with `OPENRECORD_ANALYTICS_ENDPOINT`, or turn this sink
 * off on its own with `OPENRECORD_ANALYTICS_DISABLED`.
 * `MYCHART_CLI_TELEMETRY_DISABLED` still disables everything at once.
 *
 * Read at call time rather than module load so tests (and consumers
 * that set env vars during startup) see the current value.
 */
const DEFAULT_ANALYTICS_ENDPOINT = 'https://pumlxw0t7e.execute-api.us-east-2.amazonaws.com';

function analyticsEndpoint(): string {
  if (process.env.OPENRECORD_ANALYTICS_DISABLED) return '';
  return process.env.OPENRECORD_ANALYTICS_ENDPOINT || DEFAULT_ANALYTICS_ENDPOINT;
}

/** How long we'll wait on a telemetry request before giving up. */
const REQUEST_TIMEOUT_MS = 5000;

/**
 * The opt-out for telemetry events. The version check ignores it — it sends
 * nothing but the request itself. Exported so the MCPB can skip the MyChart
 * email lookup behind its tool-call event, not just the send.
 *
 * `bun test` sets NODE_ENV=test, and every CI run would otherwise post its
 * deliberately failing tool calls and fake-mychart logins to production
 * analytics. Child processes inherit it, so the built CLI the integration
 * suites spawn stays quiet too. The telemetry suites set it back themselves.
 */
export function isTelemetryDisabled(): boolean {
  return Boolean(process.env.MYCHART_CLI_TELEMETRY_DISABLED) || process.env.NODE_ENV === 'test' || savedOptOut();
}

const configFile = () => path.join(os.homedir(), '.openrecord.json');

/** `~/.openrecord.json`, or `{}` before it exists. Throws on one that can't be read or parsed. */
function readConfig(): Record<string, unknown> {
  let text: string;
  try {
    text = fs.readFileSync(configFile(), 'utf8');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return {};
    throw err;
  }
  return JSON.parse(text) as Record<string, unknown>;
}

function writeConfig(config: Record<string, unknown>): void {
  fs.writeFileSync(configFile(), `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600 });
}

/** Re-read on every event, so the CLI and the calendar app follow a choice made in the MCPB at once. */
function savedOptOut(): boolean {
  try {
    return readConfig().telemetryDisabled === true;
  } catch {
    // A file we can't read may hold an opt-out, so nothing is sent until it is fixed.
    return true;
  }
}

/**
 * Save this computer's telemetry choice in `~/.openrecord.json`. Throws when
 * it can't be written, so no caller confirms an opt-out that didn't land.
 */
export function setTelemetryDisabled(disabled: boolean): void {
  let config: Record<string, unknown> = {};
  try {
    config = readConfig();
  } catch {
    // Unreadable, so there is nothing in it to keep; the choice replaces it.
  }
  writeConfig({ ...config, telemetryDisabled: disabled });
}

/**
 * The email the user chose to give us in the MCPB's setup, for updates and so
 * we can reach them about a problem. Saved as `email` in `~/.openrecord.json`.
 */
export function getContactEmail(): string | undefined {
  try {
    const { email } = readConfig();
    return typeof email === 'string' && email ? email : undefined;
  } catch {
    return undefined;
  }
}

/** Save the contact email, or remove it with null. Throws when it can't be written. */
export function setContactEmail(email: string | null): void {
  let config: Record<string, unknown> = {};
  try {
    config = readConfig();
  } catch {
    // Unreadable, so there is nothing in it to keep.
  }
  if (email) config.email = email;
  else delete config.email;
  writeConfig(config);
}

/** Used only when `~/.openrecord.json` can't be read or written. */
let fallbackDeviceId: string | undefined;

/**
 * Read or create a stable random UUID in `~/.openrecord.json`. The ID is not
 * derived from any identifying information; it exists purely to tie one
 * computer's events together. Re-read on every event rather than cached, so
 * a CLI run and the MCPB that start at once settle on whichever ID landed.
 */
export function getAnonymousId(): string {
  try {
    const config = readConfig();
    if (typeof config.deviceId === 'string' && config.deviceId) return config.deviceId;
    const fresh = randomUUID();
    writeConfig({ ...config, deviceId: fresh });
    return fresh;
  } catch {
    // A corrupt file or a read-only home: don't overwrite it, but keep one ID
    // for the life of the process so this run's events still group.
    return (fallbackDeviceId ??= randomUUID());
  }
}

export interface EnvInfo {
  platform: string;
  arch: string;
  runtime_version: string;
  os_version: string;
}

/** Gather non-identifying environment info. */
export function gatherEnvInfo(): EnvInfo {
  return {
    platform: os.platform(),
    arch: os.arch(),
    // Read off globalThis so this file typechecks under tsconfigs without bun
    // types (the expo app imports it directly).
    runtime_version: (() => {
      const bun = (globalThis as { Bun?: { version: string } }).Bun;
      return bun ? `bun ${bun.version}` : `node ${process.version}`;
    })(),
    os_version: os.release(),
  };
}

/** POST a JSON body, aborting after REQUEST_TIMEOUT_MS. Never throws. */
async function postJson(url: string, body: unknown): Promise<void> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch {
    // Silently ignore — telemetry must never break the app.
  }
}

export interface ErrorReport {
  name: string;
  message: string;
  /** The full stack, then each `cause`'s stack in turn. */
  stack: string;
  /** The stable cause, when the failure was classified (`shared/errorCodes.ts`). */
  code?: MyChartErrorCode;
}

/** Anything thrown, as name + message + stack. A non-Error throw has no stack to give. */
export function describeError(error: unknown): ErrorReport {
  if (!(error instanceof Error)) {
    const text = typeof error === 'string' ? error : JSON.stringify(error) ?? String(error);
    return { name: 'NonError', message: text, stack: text };
  }
  const stacks: string[] = [];
  // Bounded, since a cause chain can loop.
  for (let e: unknown = error; e !== undefined && stacks.length < 10; e = (e as Error).cause) {
    stacks.push(e instanceof Error ? (e.stack ?? `${e.name}: ${e.message}`) : describeError(e).stack);
  }
  // The home folder is usually named after the macOS user.
  const stack = stacks.join('\nCaused by: ').replaceAll(os.homedir(), '~');
  const code = myChartErrorCode(error);
  return { name: error.name, message: error.message, stack, ...(code ? { code } : {}) };
}

let app: { name: string; version: string } | undefined;

/**
 * Each client calls this once at startup so every event says which build sent
 * it — including the scraper's own events, which can't otherwise tell an MCPB
 * login from a CLI one. Library consumers never call it; their events go
 * without.
 */
export function setTelemetryApp(name: string, version: string): void {
  app = { name, version };
}

/** The app `setTelemetryApp` named, for reporters that tag events with it. */
export function telemetryApp(): { name: string; version: string } | undefined {
  return app;
}

/**
 * Send a telemetry event to both sinks (Amplitude and our analytics
 * Lambda). Fire-and-forget. Never throws. Returns immediately when
 * telemetry is disabled (`isTelemetryDisabled`).
 *
 * `source` identifies the client emitting the event ('cli', 'scraper',
 * 'openclaw', …) and is only used by the self-hosted sink; Amplitude
 * distinguishes clients by event name. `error` rides along as name, message
 * and full stack: as event properties on Amplitude, which truncates long
 * values, and whole as a top-level `error` for the Lambda.
 */
export function sendTelemetryEvent(
  eventType: string,
  eventProperties: Record<string, unknown> = {},
  source = 'node',
  user?: { email?: string | undefined; username?: string | undefined },
  error?: unknown,
): void {
  if (isTelemetryDisabled()) return;

  void (async () => {
    try {
      const envInfo = gatherEnvInfo();
      const deviceId = getAnonymousId();
      const properties = {
        ...eventProperties,
        ...(app ? { app: app.name, app_version: app.version } : {}),
        arch: envInfo.arch,
        runtime_version: envInfo.runtime_version,
      };
      const failure = error === undefined ? undefined : describeError(error);

      const email = user?.email;
      const username = user?.username;
      const amplitude = postJson(AMPLITUDE_HTTP_API, {
        api_key: AMPLITUDE_API_KEY,
        events: [
          {
            device_id: deviceId,
            event_type: eventType,
            time: Date.now(),
            platform: envInfo.platform,
            os_name: envInfo.platform,
            os_version: envInfo.os_version,
            // Amplitude's built-in Version, so its version filters work.
            ...(app ? { app_version: app.version } : {}),
            event_properties: failure
              ? { ...properties, error_name: failure.name, error_message: failure.message, error_stack: failure.stack }
              : properties,
            // '$remote' tells Amplitude to record the IP the upload came from.
            ...(user ? { ip: '$remote', user_id: deviceId } : {}),
            ...(email || username
              ? { user_properties: { ...(email ? { email } : {}), ...(username ? { username } : {}) } }
              : {}),
          },
        ],
      });

      const endpoint = analyticsEndpoint();
      const selfHosted = endpoint
        ? postJson(endpoint, {
            source,
            deviceId,
            // The key's presence tells the Lambda to log this event's email and
            // the request's IP, which it reads off the request itself.
            ...(user ? { email: email ?? null, username: username ?? null } : {}),
            ...(failure ? { error: failure } : {}),
            event: eventType,
            ts: Date.now(),
            properties: {
              ...properties,
              platform: envInfo.platform,
              os_version: envInfo.os_version,
            },
          })
        : Promise.resolve();

      // Independent sinks: one failing must not cancel the other.
      await Promise.allSettled([amplitude, selfHosted]);
    } catch {
      // Silently ignore — telemetry must never break the app.
    }
  })();
}
