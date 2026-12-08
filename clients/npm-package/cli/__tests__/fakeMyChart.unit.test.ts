// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect, beforeEach, afterEach, spyOn } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { locateFakeMyChart, parseFakeMyChartPort, runFakeMyChart } from '../fakeMyChart';

describe('mychart-cli fake-mychart --port', () => {
  it('defaults to 4000', () => {
    expect(parseFakeMyChartPort([])).toBe(4000);
  });

  it('takes the port given', () => {
    expect(parseFakeMyChartPort(['--port', '4123'])).toBe(4123);
  });

  it('refuses something that is not a port', () => {
    expect(() => parseFakeMyChartPort(['--port'])).toThrow('got nothing');
    expect(() => parseFakeMyChartPort(['--port', 'abc'])).toThrow('got abc');
    expect(() => parseFakeMyChartPort(['--port', '70000'])).toThrow();
  });
});

// A stand-in for what `prepublishOnly` stages: a build marker, and a `next`
// whose bin records how it was started instead of serving anything.
describe('mychart-cli fake-mychart', () => {
  let dir: string;
  let errors: string[];
  let errorSpy: ReturnType<typeof spyOn>;

  const stage = ({ built, next }: { built: boolean; next: boolean }) => {
    if (built) {
      mkdirSync(join(dir, 'server', '.next'), { recursive: true });
      writeFileSync(join(dir, 'server', '.next', 'BUILD_ID'), 'test');
    } else {
      mkdirSync(join(dir, 'server'), { recursive: true });
    }
    if (next) {
      const bin = join(dir, 'node_modules', 'next', 'dist', 'bin');
      mkdirSync(bin, { recursive: true });
      writeFileSync(join(dir, 'node_modules', 'next', 'package.json'), '{"name":"next"}');
      writeFileSync(
        join(bin, 'next'),
        `require('fs').writeFileSync(${JSON.stringify(join(dir, 'started.json'))}, JSON.stringify({ argv: process.argv.slice(2), cwd: process.cwd(), env: process.env.NODE_ENV })); process.exit(7);`,
      );
    }
    return join(dir, 'server');
  };

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'fake-mychart-cli-'));
    errors = [];
    errorSpy = spyOn(console, 'error').mockImplementation((...args: unknown[]) => { errors.push(args.join(' ')); });
  });

  afterEach(() => {
    errorSpy.mockRestore();
    rmSync(dir, { recursive: true, force: true });
  });

  it('points a checkout at the source server, since only the published package carries a build', async () => {
    expect(await runFakeMyChart([], stage({ built: false, next: true }))).toBe(1);
    expect(errors.join('\n')).toContain('bun run fake-mychart');
  });

  it('says how to install Next when the optional peers are missing', async () => {
    expect(await runFakeMyChart([], stage({ built: true, next: false }))).toBe(1);
    expect(errors.join('\n')).toMatch(/npm install --save-dev next@\S+ react@\S+ react-dom@\S+/);
  });

  it('refuses a bad --port before starting anything', async () => {
    expect(await runFakeMyChart(['--port', 'x'], stage({ built: true, next: true }))).toBe(1);
    expect(errors.join('\n')).toContain('--port takes a port number');
  });

  it('runs `next start` on loopback in the staged directory, and exits with its code', async () => {
    const serverDir = stage({ built: true, next: true });
    const sigintListeners = process.listenerCount('SIGINT');
    expect(locateFakeMyChart(serverDir)).toBe(join(dir, 'node_modules', 'next', 'dist', 'bin', 'next'));

    expect(await runFakeMyChart(['--port', '4123'], serverDir)).toBe(7);

    const started = JSON.parse(readFileSync(join(dir, 'started.json'), 'utf8')) as { argv: string[]; cwd: string; env: string };
    expect(started.argv).toEqual(['start', '--hostname', '127.0.0.1', '--port', '4123']);
    // The server reads its fixtures relative to its working directory.
    expect(started.cwd).toBe(realpathSync(serverDir));
    expect(started.env).toBe('production');
    expect(errors.join('\n')).toContain("hostname '127.0.0.1:4123'");
    expect(process.listenerCount('SIGINT')).toBe(sigintListeners);
  });
});
