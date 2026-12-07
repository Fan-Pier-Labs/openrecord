// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect } from 'bun:test';
import { isBlockedInstance, BLOCKED_MYCHART_INSTANCES } from '../blockedInstances';
import { myChartUserPassLogin, myChartPasskeyLogin } from '../login';
import { myChartErrorCode } from '../../../../shared/errorCodes';

describe('BLOCKED_MYCHART_INSTANCES', () => {
  it('contains central.mychart.org', () => {
    expect(BLOCKED_MYCHART_INSTANCES).toContain('central.mychart.org');
  });
});

describe('isBlockedInstance', () => {
  it('blocks central.mychart.org', () => {
    expect(isBlockedInstance('central.mychart.org')).toBe(true);
  });

  it('blocks with mixed case', () => {
    expect(isBlockedInstance('Central.MyChart.Org')).toBe(true);
  });

  it('blocks with whitespace', () => {
    expect(isBlockedInstance('  central.mychart.org  ')).toBe(true);
  });

  it('allows other mychart instances', () => {
    expect(isBlockedInstance('mychart.example.org')).toBe(false);
    expect(isBlockedInstance('mychart.ochsner.org')).toBe(false);
    expect(isBlockedInstance('mychart.geisinger.org')).toBe(false);
  });

  it('does not block partial matches', () => {
    expect(isBlockedInstance('notcentral.mychart.org')).toBe(false);
  });
});

describe('a blocked host', () => {
  // The refusal is permanent and wants different words to the person than a
  // MyChart that did not answer, so a caller has to tell them apart. Before
  // the code, the only signal was /\bnot supported\b/ over the message.
  it('throws MYCHART_UNSUPPORTED_HOST rather than a bare Error, from both sign-in paths', async () => {
    const userPass = await myChartUserPassLogin({ hostname: 'central.mychart.org', user: 'u', pass: 'p' }).catch((e: unknown) => e);
    expect(myChartErrorCode(userPass)).toBe('MYCHART_UNSUPPORTED_HOST');

    const passkey = await myChartPasskeyLogin({
      hostname: 'central.mychart.org',
      credential: { credentialId: 'x', userHandle: 'y', privateKey: 'z', signCount: 1, rpId: 'central.mychart.org' },
    }).catch((e: unknown) => e);
    expect(myChartErrorCode(passkey)).toBe('MYCHART_UNSUPPORTED_HOST');
  });
});
