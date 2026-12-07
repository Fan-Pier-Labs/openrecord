// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect } from 'bun:test';
import type { Options } from 'tsup';

import tsupConfig from '../../tsup.config';
import manifest from '../../package.json';

/**
 * tsup externalizes `dependencies` and `peerDependencies` on its own, but not
 * `optionalDependencies` — so an optional dependency left out of `external`
 * gets inlined into the bundle. For a native module like `sharp` that is worse
 * than a static import: the JS is baked in, the dynamic import it was behind
 * disappears, and the binary's own platform resolution goes with it. Nothing
 * fails; the bundle just quietly grows a copy. So this fails the build.
 */
describe('bundle externals', () => {
  // defineConfig also accepts a function form; ours is a plain array of builds.
  const configs = (Array.isArray(tsupConfig) ? tsupConfig : [tsupConfig]).filter(
    (config): config is Options => typeof config === 'object',
  );
  const optionalDeps = Object.keys(manifest.optionalDependencies ?? {});

  it('has an optional dependency to check', () => {
    // A manifest with none would make the test below pass vacuously.
    expect(optionalDeps).toContain('sharp');
  });

  it('names every optional dependency as external, in every build', () => {
    expect(configs.length).toBeGreaterThan(1);

    for (const config of configs) {
      const external = (config.external ?? []).filter((e): e is string => typeof e === 'string');
      for (const dep of optionalDeps) {
        expect(external).toContain(dep);
      }
    }
  });
});
