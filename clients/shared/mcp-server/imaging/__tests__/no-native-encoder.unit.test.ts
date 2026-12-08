// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The MCP server ships as a portable `.mcpb` bundle, and its tsup config
 * inlines everything but `@napi-rs/keyring` — so a module here that reached a
 * `sharp`-backed exporter would get sharp's JS baked into `server.cjs` along
 * with a native binary a CJS file cannot load. Imaging therefore encodes with
 * `jpeg-js` only (`convertBitmapToJpgPureJs`, `pica` for the previews).
 *
 * Nothing announces a regression: an import added here still builds, still
 * passes, and only breaks on a user's machine. So this fails the build.
 */
import { describe, expect, it } from 'bun:test';
import { readdirSync, readFileSync } from 'fs';
import { join, relative } from 'path';

const MCP_SERVER = join(import.meta.dir, '..', '..');

/** The exporters that need the native module. `to_jpg_purejs` is the allowed one. */
const NATIVE_EXPORTERS = ['to_jpg', 'to_png', 'to_tiff', 'to_webp', 'to_avif', 'load_sharp'];

const reachesNativeEncoder = (line: string) =>
  /^\s*import\s+(?!type\s)[^(]*from\s+['"][^'"]*sharp['"]/.test(line) ||
  NATIVE_EXPORTERS.some((name) => new RegExp(`exporters/${name}['"]`).test(line));

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === '__tests__' || entry.name === 'node_modules' ? [] : sourceFiles(full);
    }
    return entry.isFile() && full.endsWith('.ts') ? [full] : [];
  });
}

describe('the MCP server never reaches a native image encoder', () => {
  it('scans a meaningful number of files', () => {
    // A broken walk would make the assertion below pass vacuously.
    expect(sourceFiles(MCP_SERVER).length).toBeGreaterThan(10);
  });

  it('finds the import it is meant to find', () => {
    // Guards the pattern: if it stops matching, the guard protects nothing.
    expect(reachesNativeEncoder("import { convertBitmapToJpg } from '../exporters/to_jpg';")).toBe(true);
    expect(reachesNativeEncoder('import sharp from "sharp";')).toBe(true);
    // ...and does not flag the pure-JS one the imaging path actually uses.
    expect(reachesNativeEncoder("import { convertBitmapToJpgPureJs } from '../exporters/to_jpg_purejs';")).toBe(false);
  });

  it('imports no sharp-backed exporter anywhere', () => {
    const offenders = sourceFiles(MCP_SERVER).flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .flatMap((line, i) =>
          // Comments describe the rule; only code breaks it.
          reachesNativeEncoder(line) && !/^\s*(\/\/|\*|\/\*)/.test(line)
            ? [`${relative(MCP_SERVER, file)}:${i + 1}: ${line.trim()}`]
            : [],
        ),
    );

    expect(offenders).toEqual([]);
  });
});
