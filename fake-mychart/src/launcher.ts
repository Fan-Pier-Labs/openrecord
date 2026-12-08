// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The published entry point: start this server from someone else's test suite.
 *
 * Everything here exists so a consumer of the `mychart-cli` npm package can put
 * a real MyChart stand-in behind their own `beforeAll` instead of writing a mock
 * that encodes what they believe the library does. See CONSUMERS.md.
 *
 * It starts `next start` as a CHILD PROCESS rather than booting Next in-process,
 * for two reasons that are both load-bearing:
 *
 *   1. Three places in this server read fixtures off disk relative to
 *      `process.cwd()` (`src/data/clo-images`, `src/data/directory-logos`,
 *      `src/lib/html/assets`). A child process gets `cwd` set to this package's
 *      root; an in-process server would inherit the consumer's cwd and 404 on
 *      imaging, directory logos and every HTML page.
 *   2. All of the fake's state is module-global (sessions, passkeys, the /mode
 *      knobs). A separate process keeps it out of the consumer's test process,
 *      so `close()` really does dispose of it.
 */

import { spawn, type ChildProcess } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** One 2FA code the fake "sent". Mirrors `GET /outbox`; see README, "The outbox". */
export type OutboxMessage = {
  id: number;
  username: string | null;
  channel: 'email' | 'sms';
  code: string;
  sentAt: string;
};

export type StartFakeMyChartOptions = {
  /** Port to listen on. Omit for a free one, which is what parallel test files want. */
  port?: number;
  /** Forward the server's stdout/stderr to this process. Off by default. */
  logs?: boolean;
  /** How long to wait for the server to answer /api/health, in ms. Default 30000. */
  timeoutMs?: number;
};

export type FakeMyChartHandle = {
  /** `http://127.0.0.1:<port>` — the base URL. */
  readonly url: string;
  /**
   * `127.0.0.1:<port>` — what every scraper's `hostname` wants. Pass it with
   * `protocol: 'http'`, since there is no certificate here.
   */
  readonly host: string;
  readonly port: number;
  /**
   * Wipe every piece of mutable state back to the seed: sessions, sent messages,
   * TOTP opt-in, registered passkeys, the active proxy patient, the /mode knobs
   * and the outbox. Call it in `beforeEach` — the state is global to the server.
   */
  reset(): Promise<void>;
  /**
   * Set one of the test knobs on `POST /mode` and return the server's new mode.
   * Deliberately untyped: the knobs are documented in fake-mychart's README and
   * new ones appear there before they appear in anyone's types.
   */
  mode(knobs: Record<string, unknown>): Promise<Record<string, unknown>>;
  /** Every 2FA code the fake has "sent" `username` since the last reset, oldest first. */
  outbox(username: string): Promise<OutboxMessage[]>;
  /** Stop the server. Safe to call twice. */
  close(): Promise<void>;
};

/**
 * This file sits one level below the package root both in the repo
 * (`src/launcher.ts`) and in the published tarball (`dist/launcher.mjs`), so the
 * same arithmetic finds the root in a checkout and in a consumer's node_modules.
 */
const packageRoot = dirname(dirname(fileURLToPath(import.meta.url)));

/**
 * Is there a production build here to start?
 *
 * Always true in the published package — `prepack` builds `.next` into the
 * tarball. False in a fresh checkout of openrecord until someone runs
 * `bun run build`, which is why this is exported: it lets a suite in this repo
 * skip itself with that instruction instead of failing, and it keeps that
 * decision reading the same file `startFakeMyChart` refuses on.
 */
export function fakeMyChartIsBuilt(): boolean {
  return existsSync(join(packageRoot, '.next', 'BUILD_ID'));
}

/** Ask the OS for a port nobody is using, so parallel test files don't collide. */
async function freePort(): Promise<number> {
  return new Promise<number>((resolve, reject) => {
    const probe = createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address();
      if (typeof address !== 'object' || address === null) {
        probe.close(() => reject(new Error('Could not read the probe socket’s port')));
        return;
      }
      const { port } = address;
      probe.close(() => resolve(port));
    });
  });
}

async function waitForHealth(url: string, child: ChildProcess, timeoutMs: number, log: () => string): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`fake-mychart exited before it was ready (code ${child.exitCode}, signal ${child.signalCode}).\n${log()}`);
    }
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) {
        const body = (await res.json()) as { status?: string };
        if (body.status === 'ok') return;
      }
    } catch {
      // Not listening yet.
    }
    if (Date.now() > deadline) {
      throw new Error(`fake-mychart did not answer ${url}/api/health within ${timeoutMs}ms.\n${log()}`);
    }
    await new Promise((r) => setTimeout(r, 100));
  }
}

/**
 * Start a fake MyChart and resolve once it is answering.
 *
 * ```ts
 * const srv = await startFakeMyChart();
 * const login = await myChartUserPassLogin({
 *   hostname: srv.host, user: 'homer', pass: 'donuts123', protocol: 'http',
 * });
 * await srv.close();
 * ```
 */
export async function startFakeMyChart(options: StartFakeMyChartOptions = {}): Promise<FakeMyChartHandle> {
  const { logs = false, timeoutMs = 30_000 } = options;
  const port = options.port ?? (await freePort());
  const url = `http://127.0.0.1:${port}`;

  // The tarball ships a prebuilt `.next`; a checkout has to be built first.
  // Saying which is missing beats `next start`'s own "Could not find a
  // production build" three frames down.
  if (!fakeMyChartIsBuilt()) {
    throw new Error(
      `No production build in ${packageRoot}. In a checkout of openrecord run \`cd fake-mychart && bun install && bun run build\`; ` +
        'in an installed copy of the fake-mychart package this is a packaging bug — please report it.',
    );
  }

  const nextBin = createRequire(import.meta.url).resolve('next/dist/bin/next');
  const child = spawn(process.execPath, [nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    cwd: packageRoot,
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port) },
    stdio: logs ? ['ignore', 'inherit', 'inherit'] : ['ignore', 'pipe', 'pipe'],
  });

  // Kept only to put in the error when startup fails: without it a consumer sees
  // a bare timeout and has nothing to debug.
  const captured: string[] = [];
  const keep = (chunk: Buffer) => {
    captured.push(chunk.toString());
    if (captured.length > 100) captured.shift();
  };
  child.stdout?.on('data', keep);
  child.stderr?.on('data', keep);

  let closed = false;
  const close = async (): Promise<void> => {
    if (closed) return;
    closed = true;
    if (child.exitCode !== null || child.signalCode !== null) return;
    const exited = new Promise<void>((resolve) => child.once('exit', () => resolve()));
    child.kill('SIGTERM');
    const killer = setTimeout(() => child.kill('SIGKILL'), 5_000);
    await exited;
    clearTimeout(killer);
  };

  try {
    await waitForHealth(url, child, timeoutMs, () => captured.join(''));
  } catch (err) {
    await close();
    throw err;
  }

  return {
    url,
    host: `127.0.0.1:${port}`,
    port,
    close,
    async reset() {
      const res = await fetch(`${url}/reset`, { method: 'POST' });
      if (!res.ok) throw new Error(`fake-mychart reset failed: ${res.status} ${await res.text()}`);
    },
    async mode(knobs) {
      const res = await fetch(`${url}/mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(knobs),
      });
      if (!res.ok) throw new Error(`fake-mychart /mode failed: ${res.status} ${await res.text()}`);
      return (await res.json()) as Record<string, unknown>;
    },
    async outbox(username) {
      const res = await fetch(`${url}/outbox?username=${encodeURIComponent(username)}`);
      if (!res.ok) throw new Error(`fake-mychart /outbox failed: ${res.status} ${await res.text()}`);
      return ((await res.json()) as { messages: OutboxMessage[] }).messages;
    },
  };
}
