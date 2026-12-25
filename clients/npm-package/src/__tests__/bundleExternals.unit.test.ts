// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect } from 'bun:test';
import { readFileSync } from 'fs';
import { join } from 'path';

import manifest from '../../package.json';

/**
 * tsup externalizes `dependencies` and `peerDependencies` on its own, but not
 * `optionalDependencies` — so an optional dependency left out of `external`
 * gets inlined into the bundle. For a native module like `sharp` that is worse
 * than a static import: the JS is baked in, the dynamic import it was behind
 * disappears, and the binary's own platform resolution goes with it. Nothing
 * fails; the bundle just quietly grows a copy. So this fails the build instead.
 *
 * Read as text rather than imported: importing the config pulls tsup's and
 * esbuild's whole module graph into the shared `bun test` process, which hung a
 * later `await import('@napi-rs/keyring')` on CI and dragged the config and its
 * own imports into the per-file coverage gate.
 */
describe('bundle externals', () => {
  const CONFIG = join(import.meta.dir, '..', '..', 'tsup.config.ts');
  const source = readFileSync(CONFIG, 'utf8');
  const optionalDeps = Object.keys(manifest.optionalDependencies ?? {});

  it('has an optional dependency to check', () => {
    // A manifest with none would make the tests below pass vacuously.
    expect(optionalDeps).toContain('sharp');
  });

  it('names every optional dependency in the shared external list', () => {
    const list = /const EXTERNAL = \[([^\]]*)\]/.exec(source)?.[1];
    expect(list).toBeString();
    const named = [...(list ?? '').matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
    for (const dep of optionalDeps) {
      expect(named).toContain(dep);
    }
  });

  it('gives that list to every build', () => {
    // A build added without `external` would be the silent case all over again.
    const builds = source.match(/^\s*entry:/gm) ?? [];
    const externals = source.match(/^\s*external: EXTERNAL,$/gm) ?? [];
    expect(builds.length).toBeGreaterThan(1);
    expect(externals).toHaveLength(builds.length);
  });
});
