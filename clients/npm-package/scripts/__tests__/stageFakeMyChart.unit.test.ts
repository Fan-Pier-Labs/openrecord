// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RUNTIME_PATHS } from '../stageFakeMyChart';
import pkg from '../../package.json';
import fakePkg from '../../../../fake-mychart/package.json';

const FAKE_SRC = join(import.meta.dir, '..', '..', '..', '..', 'fake-mychart', 'src');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '__tests__' ? [] : sourceFiles(full);
    return /\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

describe('the fake MyChart bundled into mychart-cli', () => {
  it('ships every directory the server reads off disk', () => {
    // In a checkout these resolve whether or not they are staged, so a new one
    // missing from RUNTIME_PATHS breaks only the published package.
    const read = sourceFiles(FAKE_SRC).flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/join\(process\.cwd\(\),\s*'([^']+)'\)/g)].flatMap((m) => (m[1] ? [m[1]] : [])),
    );
    expect(read.length).toBeGreaterThan(0);
    for (const dir of read) expect(RUNTIME_PATHS).toContain(dir);
  });

  it('asks for the Next.js the server was built with, and only optionally', () => {
    const fakeDeps = fakePkg.dependencies as Record<string, string>;
    for (const [name, range] of Object.entries(pkg.peerDependencies)) {
      expect(range).toBe(fakeDeps[name] ?? 'missing from fake-mychart');
      expect((pkg.peerDependenciesMeta as Record<string, { optional: boolean }>)[name]?.optional).toBe(true);
    }
    expect(Object.keys(pkg.peerDependencies).sort()).toEqual(['next', 'react', 'react-dom']);
  });
});
