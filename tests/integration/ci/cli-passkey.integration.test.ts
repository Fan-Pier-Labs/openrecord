// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * CLI Integration Tests — Passkey Setup & Removal
 *
 * Tests that the CLI can set up and remove passkeys on a fake-mychart
 * server running in Docker Compose (or locally).
 *
 * Requires fake-mychart on port 4000 (`PORT=4000 bun run fake-mychart`).
 *
 * Run: bun run test:integration
 */

import { describe, it, expect, afterAll, beforeAll } from 'bun:test';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const FAKE_MYCHART_HOST = process.env.CI_FAKE_MYCHART_CLI_HOST || 'localhost:4000';
const FAKE_MYCHART_URL = process.env.CI_FAKE_MYCHART_URL || 'http://localhost:4000';
const PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..');
// Run the BUILT binary (`clients/npm-package/dist/cli.cjs`), not the TypeScript source.
// CI must `cd clients/npm-package && bun run build` before this test file runs.
const CLI_BIN = path.join(PROJECT_ROOT, 'clients/npm-package', 'dist', 'cli.cjs');

// Temp dirs for passkey/TOTP credential storage (avoid polluting real dirs)
const TEMP_DIR = fs.mkdtempSync(path.join(PROJECT_ROOT, '.test-cli-passkey-'));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Shorter than the 60s test timeout on purpose. These runs hang intermittently
// in CI, and when the kill and the test timeout landed together, bun reported
// the timeout and the CLI's output was never printed — so nobody could see
// which request it was stuck on. Killing it first lets the close handler print it.
const CLI_TIMEOUT_MS = 45_000;

function runCli(args: string[], timeoutMs = CLI_TIMEOUT_MS): Promise<{ code: number; stdout: string; stderr: string }> {
  if (!fs.existsSync(CLI_BIN)) {
    throw new Error(
      `Built CLI binary not found at ${CLI_BIN}. Run: cd clients/npm-package && bun run build`
    );
  }
  return new Promise((resolve) => {
    const proc = spawn(CLI_BIN, args, {
      cwd: TEMP_DIR,
      env: {
        ...process.env,
        // Use temp dir as working directory so .passkey-credentials/ is created there
        HOME: TEMP_DIR,
      },
      timeout: timeoutMs,
    });

    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (d: Buffer) => { stdout += d.toString(); });
    proc.stderr.on('data', (d: Buffer) => { stderr += d.toString(); });

    proc.on('close', (code, signal) => {
      if (signal) {
        console.error(
          `mychart-cli ${args.join(' ')} was killed (${signal}) after ${timeoutMs}ms. Its output:\n` +
          `--- stdout ---\n${stdout}\n--- stderr ---\n${stderr}`,
        );
      }
      resolve({ code: code ?? 1, stdout, stderr });
    });

    proc.on('error', (err) => {
      resolve({ code: 1, stdout, stderr: stderr + '\n' + err.message });
    });
  });
}

async function loginToFakeMychart(): Promise<string> {
  const loginRes = await fetch(`${FAKE_MYCHART_URL}/MyChart/Authentication/Login/DoLogin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `LoginInfo=${encodeURIComponent(JSON.stringify({
      Credentials: {
        Username: btoa('homer'),
        Password: btoa('donuts123'),
      },
    }))}`,
    redirect: 'manual',
  });
  const setCookie = loginRes.headers.getSetCookie?.() ?? [];
  const sessionCookie = setCookie.find(c => c.startsWith('MyChartSession='));
  if (!sessionCookie) {
    throw new Error('Failed to get session cookie from fake-mychart');
  }
  return sessionCookie.split(';')[0]!;
}

async function getPasskeysFromFakeMychart(): Promise<unknown[]> {
  const cookieValue = await loginToFakeMychart();
  const res = await fetch(`${FAKE_MYCHART_URL}/MyChart/api/passkey-management/LoadPasskeyInfo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': cookieValue, '__RequestVerificationToken': 'tok-test' },
    body: '{}',
  });
  const data = await res.json() as { passkeys?: unknown[] };
  return data.passkeys ?? [];
}

async function deleteAllPasskeysFromFakeMychart(): Promise<void> {
  const cookieValue = await loginToFakeMychart();
  const res = await fetch(`${FAKE_MYCHART_URL}/MyChart/api/passkey-management/LoadPasskeyInfo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': cookieValue, '__RequestVerificationToken': 'tok-test' },
    body: '{}',
  });
  const data = await res.json() as { passkeys?: Array<{ rawId: string }> };
  for (const pk of data.passkeys ?? []) {
    await fetch(`${FAKE_MYCHART_URL}/MyChart/api/passkey-management/DeletePasskey`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cookie': cookieValue, '__RequestVerificationToken': 'tok-test' },
      body: JSON.stringify({ rawId: pk.rawId }),
    });
  }
}

async function getTotpStatusFromFakeMychart(): Promise<boolean> {
  const cookieValue = await loginToFakeMychart();
  const res = await fetch(`${FAKE_MYCHART_URL}/MyChart/api/secondary-validation/GetTwoFactorInfo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': cookieValue, '__RequestVerificationToken': 'tok-test' },
    body: '{}',
  });
  const data = await res.json() as { IsTotpEnabled?: boolean };
  return data.IsTotpEnabled ?? false;
}

// ---------------------------------------------------------------------------
// Cleanup
// ---------------------------------------------------------------------------

afterAll(() => {
  // Clean up temp directory
  try {
    fs.rmSync(TEMP_DIR, { recursive: true, force: true });
  } catch {
    // ignore
  }
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('CLI passkey operations against fake-mychart', () => {
  // Start from the seed, not from whatever ran last. This suite now shares one
  // fake-mychart with every other integration suite in the repo, and bun runs
  // files in directory-entry order — which changes whenever a file is added or
  // renamed. Deleting only the passkeys was enough when this directory had its
  // own server; a full reset is what makes the order irrelevant.
  beforeAll(async () => {
    try {
      await fetch(`${FAKE_MYCHART_URL}/reset`, { method: 'POST' });
      await deleteAllPasskeysFromFakeMychart();
    } catch { /* server may not be up yet */ }
  });

  it('health check — fake-mychart is reachable', async () => {
    const res = await fetch(`${FAKE_MYCHART_URL}/api/health`);
    expect(res.ok).toBe(true);
  });

  it('no passkeys exist initially', async () => {
    const passkeys = await getPasskeysFromFakeMychart();
    expect(passkeys.length).toBe(0);
  });

  it('CLI --set-up-passkey registers a passkey', async () => {
    const result = await runCli([
      '--host', FAKE_MYCHART_HOST,
      '--user', 'homer',
      '--pass', 'donuts123',
      '--local',
      '--no-cache',
      '--set-up-passkey',
    ]);

    // CLI should succeed
    const output = result.stdout + result.stderr;
    expect(output).toContain('passkey');
    expect(result.code).toBe(0);
  }, 60_000);

  it('passkey exists on fake-mychart after setup', async () => {
    const passkeys = await getPasskeysFromFakeMychart();
    expect(passkeys.length).toBe(1);
  });

  it('CLI --list-passkeys shows the registered passkey', async () => {
    const result = await runCli([
      '--host', FAKE_MYCHART_HOST,
      '--user', 'homer',
      '--pass', 'donuts123',
      '--local',
      '--no-cache',
      '--list-passkeys',
    ]);

    const output = result.stdout + result.stderr;
    // The flag now routes through the list_passkeys capability, which prints
    // its JSON result: { "count": 1, "passkeys": [...] }.
    expect(output).toContain('"count": 1');
    expect(result.code).toBe(0);
  }, 60_000);

  it('CLI --delete-passkey removes the passkey', async () => {
    const result = await runCli([
      '--host', FAKE_MYCHART_HOST,
      '--user', 'homer',
      '--pass', 'donuts123',
      '--local',
      '--no-cache',
      '--delete-passkey',
    ]);

    const output = result.stdout + result.stderr;
    // JSON from the delete_passkey capability: { "deleted": [...], "failed": [] }.
    expect(output).toContain('"deleted"');
    expect(output).toContain('"failed": []');
    expect(result.code).toBe(0);
  }, 60_000);

  it('no passkeys on fake-mychart after deletion', async () => {
    const passkeys = await getPasskeysFromFakeMychart();
    expect(passkeys.length).toBe(0);
  });
});

describe('CLI TOTP operations against fake-mychart', () => {
  it('TOTP is disabled initially', async () => {
    const enabled = await getTotpStatusFromFakeMychart();
    expect(enabled).toBe(false);
  });

  it('CLI --set-up-totp enables TOTP', async () => {
    const result = await runCli([
      '--host', FAKE_MYCHART_HOST,
      '--user', 'homer',
      '--pass', 'donuts123',
      '--local',
      '--no-cache',
      '--set-up-totp',
    ]);

    const output = result.stdout + result.stderr;
    expect(output).toContain('TOTP setup complete');
    expect(result.code).toBe(0);
  }, 60_000);

  it('TOTP is enabled on fake-mychart after setup', async () => {
    const enabled = await getTotpStatusFromFakeMychart();
    expect(enabled).toBe(true);
  });

  it('CLI --disable-totp disables TOTP', async () => {
    const result = await runCli([
      '--host', FAKE_MYCHART_HOST,
      '--user', 'homer',
      '--pass', 'donuts123',
      '--local',
      '--no-cache',
      '--disable-totp',
    ]);

    const output = result.stdout + result.stderr;
    expect(output).toContain('TOTP disabled');
    expect(result.code).toBe(0);
  }, 60_000);

  it('TOTP is disabled on fake-mychart after disable', async () => {
    const enabled = await getTotpStatusFromFakeMychart();
    expect(enabled).toBe(false);
  });
});
