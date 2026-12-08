// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

// `mychart-cli fake-mychart [--port <n>]` — run the fake MyChart server this
// repo's own integration tests run against, so another project can start one
// before its test run, point the library at it, and call resetFakeMyChart()
// between tests. Runs in the foreground until killed.

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { peerDependencies } from '../package.json';

// Staged beside the bundle by `prepublishOnly` (scripts/stageFakeMyChart.ts), so only
// the published package has it; a checkout runs the fake from source instead.
const SERVER_DIR = join(__dirname, 'fake-mychart');

const DEFAULT_PORT = 4000;

export function parseFakeMyChartPort(args: string[]): number {
  const i = args.indexOf('--port');
  if (i === -1) return DEFAULT_PORT;
  const port = Number(args[i + 1]);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`--port takes a port number, got ${args[i + 1] ?? 'nothing'}`);
  }
  return port;
}

function fail(message: string): never {
  console.error(`mychart-cli fake-mychart: ${message}`);
  process.exit(1);
}

export function runFakeMyChart(args: string[]): void {
  let port: number;
  try {
    port = parseFakeMyChartPort(args);
  } catch (err) {
    fail((err as Error).message);
  }

  if (!existsSync(join(SERVER_DIR, '.next', 'BUILD_ID'))) {
    fail('only the published mychart-cli package carries the fake MyChart. In an openrecord checkout run `bun run fake-mychart`.');
  }

  // next, react and react-dom are optional peer dependencies: everyone who
  // installs mychart-cli for the CLI, the library or `mcp` would otherwise pay
  // ~300MB for a server only test suites run.
  let nextBin: string;
  try {
    nextBin = createRequire(join(SERVER_DIR, 'noop.js')).resolve('next/dist/bin/next');
  } catch {
    const install = Object.entries(peerDependencies).map(([name, range]) => `${name}@${range}`).join(' ');
    fail(`the fake MyChart needs Next.js beside mychart-cli. Install it with: npm install --save-dev ${install}`);
  }

  console.error(
    `Starting fake MyChart on http://127.0.0.1:${port} — pass hostname '127.0.0.1:${port}' with protocol 'http'.\n` +
      "  homer / donuts123   no 2FA, has family members to switch to\n" +
      "  marge / donuts123   2FA on; the code 123456 is always accepted\n" +
      `  resetFakeMyChart('127.0.0.1:${port}') puts every account back to its seed state.`,
  );

  // A child process rather than Next in-process: the server reads fixtures off
  // disk relative to its working directory, and keeps all its state in module
  // globals that must not land in the caller's process.
  const child = spawn(process.execPath, [nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    cwd: SERVER_DIR,
    env: { ...process.env, NODE_ENV: 'production' },
    stdio: 'inherit',
  });
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => child.kill(signal));
  }
  child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
}
