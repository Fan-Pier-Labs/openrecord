// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The code that decrypts a browser's saved passwords ships only in the Claude
 * Desktop extension. npm's publish-time malware scan flags it, so the moment it
 * is reachable from the mychart-cli bundle, publishing that package fails.
 * tsup bundles whatever the npm package's sources import, so the guard is that
 * no code outside the extension imports from the extension.
 */
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const REPO_ROOT = join(import.meta.dir, "..");
const IMPORT = /(?:from\s+|import\(\s*|require\(\s*)['"]([^'"]*claude-desktop-extension[^'"]*)['"]/g;

test("no source outside the extension imports from it", () => {
  const files = Bun.spawnSync(["git", "ls-files", "--", "*.ts", "*.tsx"], { cwd: REPO_ROOT })
    .stdout.toString()
    .split("\n")
    .filter((f) => f && !f.startsWith("clients/claude-desktop-extension/") && !/(^|\/)__tests__\/|\.test\.tsx?$/.test(f));
  const offenders = files.flatMap((f) =>
    [...readFileSync(join(REPO_ROOT, f), "utf8").matchAll(IMPORT)].map((m) => `${f}: ${m[1]}`),
  );
  expect(offenders).toEqual([]);
});
