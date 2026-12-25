// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetLogSink, silenceLogger } from '../../../../shared/logger';
import { MyChartRequest } from '../myChartRequest';
import { renewMyChartSession } from '../sessionRenewal';

/**
 * Renewal's refusals. Each one must come back `false` so the caller throws
 * SessionExpiredError instead of retrying — above all when the session was on
 * another family member's record and could not be put back on it, where a
 * retry would read the account holder's chart under the other patient's name.
 */

const OTHER_PATIENT = { id: 'proxy-2', isSelf: false, displayName: 'Bart' };

function request(): MyChartRequest {
  return new MyChartRequest('mychart.example.org');
}

beforeEach(() => {
  silenceLogger();
});

afterEach(() => {
  resetLogSink();
});

describe('renewMyChartSession', () => {
  it('refuses when no reauthenticate hook is wired', async () => {
    expect(await renewMyChartSession(request())).toBe(false);
  });

  it('refuses, rather than throwing, when the reauthenticate hook throws', async () => {
    const req = request();
    let restored = false;
    req.reauthenticate = () => Promise.reject(new Error('network down'));
    req.activeProxyTarget = OTHER_PATIENT;
    req.restoreProxyContext = () => {
      restored = true;
      return Promise.resolve();
    };

    expect(await renewMyChartSession(req)).toBe(false);
    expect(restored).toBe(false);
  });

  it('refuses when the hook reports it could not log back in', async () => {
    const req = request();
    req.reauthenticate = () => Promise.resolve(false);
    expect(await renewMyChartSession(req)).toBe(false);
  });

  it('renews an account-holder session without needing a restore hook', async () => {
    const req = request();
    req.reauthenticate = () => Promise.resolve(true);
    req.activeProxyTarget = { id: 'self', isSelf: true, displayName: 'Homer' };
    expect(await renewMyChartSession(req)).toBe(true);
  });

  it("puts the session back on the other patient's record after re-login, before reporting success", async () => {
    const req = request();
    const calls: string[] = [];
    req.reauthenticate = () => {
      calls.push('reauthenticate');
      return Promise.resolve(true);
    };
    req.activeProxyTarget = OTHER_PATIENT;
    req.restoreProxyContext = () => {
      calls.push('restore');
      return Promise.resolve();
    };

    expect(await renewMyChartSession(req)).toBe(true);
    expect(calls).toEqual(['reauthenticate', 'restore']);
  });

  it("refuses when the session was on another patient's record and no restore hook is armed", async () => {
    // Re-login lands on the account holder. Without a way back to the other
    // record, a retry would read the wrong chart.
    const req = request();
    req.reauthenticate = () => Promise.resolve(true);
    req.activeProxyTarget = OTHER_PATIENT;

    expect(await renewMyChartSession(req)).toBe(false);
  });

  it("refuses when restoring the other patient's record fails", async () => {
    const req = request();
    req.reauthenticate = () => Promise.resolve(true);
    req.activeProxyTarget = OTHER_PATIENT;
    req.restoreProxyContext = () => Promise.reject(new Error('proxy switch not verified'));

    expect(await renewMyChartSession(req)).toBe(false);
  });

  it('tries again on the next call after a failed renewal', async () => {
    // The single-flight promise is cleared once settled, so one failure does
    // not pin every later request to it.
    const req = request();
    let attempts = 0;
    req.reauthenticate = () => {
      attempts++;
      return attempts === 1 ? Promise.reject(new Error('transient')) : Promise.resolve(true);
    };

    expect(await renewMyChartSession(req)).toBe(false);
    expect(await renewMyChartSession(req)).toBe(true);
    expect(attempts).toBe(2);
  });
});
