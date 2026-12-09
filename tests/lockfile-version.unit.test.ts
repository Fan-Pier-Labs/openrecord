// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Every `bun.lock` must be readable by the bun CI pins in `.bun-version`.
 *
 * bun 1.3.14 cannot read a `lockfileVersion: 2` lockfile, and it does not fail
 * on one: it prints "Unknown lockfile version", exits 0 — `--frozen-lockfile`
 * included — and resolves every dependency fresh. A newer local bun writes v2
 * when it creates a lockfile, so one slipped in once and CI ran unpinned
 * without anyone seeing it. Raise the ceiling when `.bun-version` moves to a
 * bun that reads v2.
 */
import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const REPO_ROOT = join(import.meta.dir, "..");
const MAX_LOCKFILE_VERSION = 1;
const SKIP_DIRS = new Set(["node_modules", "dist", ".next", "coverage", ".git", ".claude"]);

function lockfiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : lockfiles(join(dir, entry.name));
    return entry.name === "bun.lock" ? [join(dir, entry.name)] : [];
  });
}

test(`every bun.lock is lockfileVersion <= ${MAX_LOCKFILE_VERSION}, which the pinned bun can read`, () => {
  const found = lockfiles(REPO_ROOT);
  expect(found.length).toBeGreaterThan(0);
  const tooNew = found
    .map((file) => ({ file: relative(REPO_ROOT, file), version: Number(/"lockfileVersion":\s*(\d+)/.exec(readFileSync(file, "utf8"))?.[1]) }))
    .filter(({ version }) => !(version <= MAX_LOCKFILE_VERSION));
  expect(tooNew).toEqual([]);
});
