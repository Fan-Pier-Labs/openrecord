// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';
import * as path from 'node:path';

const MODULE = path.join(import.meta.dir, '..', 'capabilityActions.ts');
const PAYLOAD_LENGTH = 1_000_000;

describe('printPayload', () => {
  it('delivers a payload larger than the pipe buffer before the CLI exits', () => {
    // A real pipe with a reader that starts late, because only that fills the buffer.
    const script = `
      const { printPayload } = await import(${JSON.stringify(MODULE)});
      await printPayload('x'.repeat(${PAYLOAD_LENGTH}));
      process.exit(0);
    `;
    const result = spawnSync('sh', ['-c', '"$BUN_BIN" -e "$SCRIPT" | (sleep 1; wc -c)'], {
      env: { ...process.env, BUN_BIN: process.execPath, SCRIPT: script, MYCHART_CLI_TELEMETRY_DISABLED: '1' },
      encoding: 'utf-8',
    });
    expect(result.stderr).toBe('');
    expect(Number(result.stdout.trim())).toBe(PAYLOAD_LENGTH + 1);
  });
});
