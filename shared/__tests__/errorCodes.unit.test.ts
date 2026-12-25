// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The code contract: the enum, the doc and the error classes agree, and
 * nothing a consumer branches on is left to prose.
 */
import { describe, expect, it } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { MYCHART_ERROR_CODES, MyChartErrors, myChartErrorCode } from '../errorCodes';
import { CodedError, DetailedError } from '../detailedError';
import { describeError } from '../telemetry';

const REPO_ROOT = join(import.meta.dir, '..', '..');
const SKIP_DIRS = new Set(['node_modules', 'dist', '.next', 'coverage', '.git', '__tests__']);

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(full));
    else if (entry.name.endsWith('.ts') && !entry.name.includes('.test.')) out.push(full);
  }
  return out;
}

describe('the error-code enum', () => {
  it('has no duplicates', () => {
    expect(new Set(MYCHART_ERROR_CODES).size).toBe(MYCHART_ERROR_CODES.length);
  });

  it('documents every code in docs/error-codes.md, which is the contract', () => {
    const doc = readFileSync(join(REPO_ROOT, 'docs', 'error-codes.md'), 'utf8');
    for (const code of MYCHART_ERROR_CODES) expect(doc).toContain(`\`${code}\``);
  });

  it('has no code in the doc that the enum dropped', () => {
    const doc = readFileSync(join(REPO_ROOT, 'docs', 'error-codes.md'), 'utf8');
    const documented = new Set(doc.match(/MYCHART_[A-Z0-9_]+/g) ?? []);
    // The doc names this one only to say why it does not exist yet.
    documented.delete('MYCHART_RATE_LIMITED');
    documented.delete('MYCHART_ERROR_CODES');
    expect([...documented].filter((c) => !(MYCHART_ERROR_CODES as readonly string[]).includes(c))).toEqual([]);
  });
});

describe('every error class this library throws', () => {
  // `DetailedError` is the base: its code is optional because clients throw it
  // for failures that are not MyChart's (a local file, a Google token).
  const EXEMPT = new Set(['DetailedError']);
  const files = [...sourceFiles(join(REPO_ROOT, 'scrapers')), ...sourceFiles(join(REPO_ROOT, 'shared'))];

  it('finds the sources at all', () => {
    // Guards the assertion below from passing because the walk broke.
    expect(files.length).toBeGreaterThan(100);
  });

  it('declares a code, so no caller has to read a message to tell failures apart', () => {
    const missing: string[] = [];
    for (const file of files) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/class (\w+) extends Error\b/g)) {
        const name = match[1]!;
        if (EXEMPT.has(name)) continue;
        // The declaration goes at the top of the body, before the constructor.
        if (!/\bcode\b/.test(source.slice(match.index, match.index + 300))) {
          missing.push(`${relative(REPO_ROOT, file)}: ${name}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });
});

describe('myChartErrorCode', () => {
  it('reads the code off anything thrown that carries one', () => {
    expect(myChartErrorCode(new CodedError('MYCHART_UNSUPPORTED_HOST', 'nope'))).toBe('MYCHART_UNSUPPORTED_HOST');
    expect(myChartErrorCode(new DetailedError('m', 'd', 'MYCHART_WAF_BLOCKED'))).toBe('MYCHART_WAF_BLOCKED');
  });

  it('is null for a failure this library never classified, rather than a near-miss code', () => {
    expect(myChartErrorCode(new Error('boom'))).toBeNull();
    expect(myChartErrorCode(new DetailedError('m', 'd'))).toBeNull();
    // A `code` from somewhere else — Node's `ECONNREFUSED`, a consumer's own.
    expect(myChartErrorCode(Object.assign(new Error('boom'), { code: 'ECONNREFUSED' }))).toBeNull();
    expect(myChartErrorCode('plain string')).toBeNull();
    expect(myChartErrorCode(null)).toBeNull();
  });
});

describe('CodedError', () => {
  it('says the same thing to a log and to the user, because it names nothing from a chart', () => {
    const err = new CodedError('MYCHART_UNSUPPORTED_HOST', 'central.mychart.org is not supported.');
    expect(err.message).toBe('central.mychart.org is not supported.');
    expect(err.detailedMessage).toBe(err.message);
    expect(err.code).toBe('MYCHART_UNSUPPORTED_HOST');
  });
});

describe('error reporting', () => {
  it('carries the code, so our own dashboards group by cause instead of by wording', () => {
    expect(describeError(new CodedError('MYCHART_SESSION_EXPIRED', 'expired')).code).toBe('MYCHART_SESSION_EXPIRED');
  });

  it('leaves the field off an unclassified error rather than inventing a code', () => {
    expect(describeError(new Error('boom'))).not.toHaveProperty('code');
  });
});

describe('MyChartErrors', () => {
  it('names every code once, by the code without its prefix', () => {
    expect(Object.values(MyChartErrors).sort()).toEqual([...MYCHART_ERROR_CODES].sort());
    for (const [name, code] of Object.entries(MyChartErrors)) expect(code as string).toBe(`MYCHART_${name}`);
    expect(MyChartErrors.UNSUPPORTED_HOST).toBe('MYCHART_UNSUPPORTED_HOST');
  });

  it('cannot be changed', () => {
    expect(Object.isFrozen(MyChartErrors)).toBe(true);
  });
});
