// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { defineConfig } from 'tsup';
import { chmod } from 'node:fs/promises';
import { copySqliteWasm } from '../shared/copySqliteWasm';

// Two builds:
// 1. The library (`src/index.ts` → ESM + CJS + .d.ts).
// 2. The CLI (`cli/entry.ts` → CJS only, with #!/usr/bin/env node shebang)
//    published as the `mychart-cli` bin. entry.ts calls runCli() explicitly —
//    cli.ts's own `if (import.meta.main)` self-run evaluates to false in a
//    CJS bundle, so the binary must not rely on it.

// tsup externalizes `dependencies` and `peerDependencies` automatically but not
// `optionalDependencies`, so `sharp` has to be named: left to the default it
// gets bundled, which defeats both the lazy load and the native binary's own
// platform resolution.
const EXTERNAL = ['sharp'];

export default defineConfig([
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    outExtension: ({ format }) => ({ js: format === 'cjs' ? '.cjs' : '.js' }),
    dts: true,
    sourcemap: true,
    clean: true,
    splitting: false,
    target: 'node18',
    esbuildOptions(options) {
      // dev-main `if (import.meta.main)` blocks intentionally evaluate to
      // `false` when bundled into CJS — that's the whole point.
      options.logOverride = { ...(options.logOverride ?? {}), 'empty-import-meta': 'silent' };
    },
    external: EXTERNAL,
    noExternal: [/scrapers[\\/]myChart/],
  },
  {
    entry: { cli: 'cli/entry.ts' },
    format: ['cjs'],
    outExtension: () => ({ js: '.cjs' }),
    dts: false,
    sourcemap: true,
    clean: false, // don't blow away the library build
    splitting: false,
    target: 'node18',
    esbuildOptions(options) {
      options.logOverride = { ...(options.logOverride ?? {}), 'empty-import-meta': 'silent' };
    },
    banner: { js: '#!/usr/bin/env node' },
    // Bundle the scraper sources + the CLI helper modules. `mychart-cli mcp`
    // (clients/shared/mcp-server) rides in the same file; its
    // one native dependency, @napi-rs/keyring, stays external as a real
    // dependency in package.json.
    external: EXTERNAL,
    noExternal: [/scrapers[\\/]myChart/, /cli[\\/]/, /shared[\\/]/, /read-local-passwords/],
    // chmod the output so it's executable as a bin; the sqlite .wasm goes beside it.
    onSuccess: async () => {
      copySqliteWasm(__dirname);
      try {
        await chmod('dist/cli.cjs', 0o755);
      } catch {
        // ignore — file may not exist on a failed build
      }
    },
  },
]);
