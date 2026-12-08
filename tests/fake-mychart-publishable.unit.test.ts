// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * `fake-mychart` is published to npm so a consumer of `mychart-cli` can start a
 * real MyChart stand-in in their own test suite (`startFakeMyChart`). What makes
 * that fragile is not the code — it is the tarball.
 *
 * Nothing else in this repo would notice a file left out of `files`: in a
 * checkout the whole directory is on disk, so every path resolves whether or not
 * the package would have shipped it. The failure shows up only in someone
 * else's CI, as a 500 from an endpoint that works fine here.
 *
 * So this test reads the package's own manifest and checks the two things a
 * checkout can't:
 *
 *   - every directory the server reads off disk at runtime is shipped, found by
 *     scanning for `process.cwd()` rather than from a list kept here;
 *   - the manifest is still publishable at all — `private` gone, the prebuilt
 *     `.next` and the config `next start` reads both in `files`, entry points
 *     under `dist/`.
 */
import { describe, expect, it } from 'bun:test'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const PKG_DIR = join(import.meta.dir, '..', 'fake-mychart')
const manifest = JSON.parse(readFileSync(join(PKG_DIR, 'package.json'), 'utf8')) as {
  name?: string
  private?: boolean
  license?: string
  scripts?: Record<string, string>
  main?: string
  types?: string
  files?: string[]
  exports?: Record<string, Record<string, string>>
}

/** Every `*.ts` under fake-mychart/src, tests included. */
function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry)
    if (entry === 'node_modules') return []
    if (statSync(full).isDirectory()) return sourceFiles(full)
    return entry.endsWith('.ts') ? [full] : []
  })
}

/**
 * Directories read relative to the server's working directory. These are the
 * fixtures Next does not bundle — page assets, directory logos, CLO imaging —
 * and each one has to be listed in `files` by hand.
 */
function cwdRelativeDirs(): string[] {
  const found = new Set<string>()
  for (const file of sourceFiles(join(PKG_DIR, 'src'))) {
    const source = readFileSync(file, 'utf8')
    for (const match of source.matchAll(/join\(\s*process\.cwd\(\)\s*,\s*['"]([^'"]+)['"]/g)) {
      if (match[1]) found.add(match[1])
    }
  }
  return [...found].sort()
}

/** Does `files` ship this path? An entry covers itself and everything below it. */
function isShipped(path: string, files: string[]): boolean {
  return files.some((entry) => {
    const clean = entry.replace(/^\.\//, '').replace(/\/$/, '')
    return path === clean || path.startsWith(`${clean}/`)
  })
}

describe('fake-mychart is publishable', () => {
  it('is not marked private', () => {
    expect(manifest.private).toBeUndefined()
    expect(manifest.name).toBe('fake-mychart')
  })

  it('ships every directory the server reads off disk at runtime', () => {
    const dirs = cwdRelativeDirs()
    // A guard that found nothing would pass silently; these reads exist today.
    expect(dirs.length).toBeGreaterThan(0)
    for (const dir of dirs) {
      expect(existsSync(join(PKG_DIR, dir))).toBe(true)
      expect(isShipped(dir, manifest.files ?? [])).toBe(true)
    }
  })

  it('ships the production build and the config `next start` reads', () => {
    const files = manifest.files ?? []
    expect(isShipped('.next', files)).toBe(true)
    expect(isShipped('next.config.ts', files)).toBe(true)
  })

  it('points its entry points at the launcher build', () => {
    const built = ['./dist/launcher.mjs', './dist/launcher.d.ts']
    expect(manifest.main).toBe(built[0])
    expect(manifest.types).toBe(built[1])
    expect(manifest.exports?.['.']).toEqual({ types: built[1]!, default: built[0]! })
    expect(isShipped('dist', manifest.files ?? [])).toBe(true)
    // The source those two are compiled from, by `bun run build:launcher`.
    expect(existsSync(join(PKG_DIR, 'src', 'launcher.ts'))).toBe(true)
  })

  it('builds everything it ships but does not keep in git', () => {
    // `.next`, `dist` and `LICENSE` are all gitignored here, so `prepack` is the
    // only thing that puts them in the tarball. Publishing a source-available
    // package with no licence text in it is the one of those that can't be
    // fixed after the fact.
    const prepack = (manifest.scripts?.prepack ?? '')
    expect(isShipped('LICENSE', manifest.files ?? [])).toBe(true)
    expect(prepack).toContain('LICENSE')
    expect(prepack).toContain('next build')
    expect(prepack).toContain('build:launcher')
    expect(manifest.license).toBe('SEE LICENSE IN LICENSE')
  })
})
