// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

// Run by `prepublishOnly`: build fake-mychart and copy what `next start` reads
// into dist/fake-mychart, where `mychart-cli fake-mychart` looks for it. Not
// `prepack`, which every `npm pack` runs, including the MCP integration test's
// and attw's in CI, none of which needs a production build of the fake.

import { execFileSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';

const FAKE_DIR = join(import.meta.dir, '..', '..', '..', 'fake-mychart');
const OUT_DIR = join(import.meta.dir, '..', 'dist', 'fake-mychart');

// The three src/ directories are fixtures the server reads off disk relative to
// its working directory; leave one out and only the pages that use it break.
export const RUNTIME_PATHS = [
  '.next',
  'next.config.ts',
  'src/data/clo-images',
  'src/data/directory-logos',
  'src/lib/html/assets',
];

// The build cache, and `next dev`'s output if this checkout ever ran it.
const NOT_SHIPPED = [join('.next', 'cache'), join('.next', 'dev')];

function stageFakeMyChart(): void {
  execFileSync('bun', ['install', '--frozen-lockfile'], { cwd: FAKE_DIR, stdio: 'inherit' });
  execFileSync('bun', ['run', 'build'], { cwd: FAKE_DIR, stdio: 'inherit' });
  rmSync(OUT_DIR, { recursive: true, force: true });
  for (const path of RUNTIME_PATHS) {
    cpSync(join(FAKE_DIR, path), join(OUT_DIR, path), {
      recursive: true,
      filter: (src) => !NOT_SHIPPED.includes(relative(FAKE_DIR, src)),
    });
  }
}

if (import.meta.main) stageFakeMyChart();
