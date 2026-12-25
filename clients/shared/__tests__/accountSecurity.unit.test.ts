// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * `delete_passkey` reads the id off whatever `listPasskeys` returned.
 *
 * fake-mychart answers LoadPasskeyInfo in exactly one casing, so the
 * integration suite can't see what happens on an instance that Pascal-cases
 * the entries: the capability used to find no `rawId`, report "No passkeys are
 * registered on this account", and leave the passkey in place.
 */

import { describe, it, expect, beforeAll, afterAll } from 'bun:test';
import { executeCapability } from '../capabilities';
import { silenceLogger, resetLogSink } from '../../../shared/logger';
import {
  createMockRequest,
  jsonResponse,
  type RouteHandler,
} from '../../../scrapers/myChart/auth/__tests__/mockMyChartRequest';

beforeAll(silenceLogger);
afterAll(resetLogSink);

const CSRF = 'csrf-token-for-tests';

/** CSRF + a LoadPasskeyInfo answering `list`, with DeletePasskey succeeding. */
function routes(list: unknown): Record<string, RouteHandler> {
  return {
    '/Home/CSRFToken': () => jsonResponse({ Token: CSRF }),
    '/api/passkey-management/LoadPasskeyInfo': () => jsonResponse(list),
    '/api/passkey-management/DeletePasskey': () => jsonResponse({ success: true }),
  };
}

describe('delete_passkey', () => {
  it('deletes every passkey when no id is given', async () => {
    const { req, calls } = createMockRequest(routes({ passkeys: [{ rawId: 'a' }, { rawId: 'b' }] }));
    expect(await executeCapability(req, 'delete_passkey')).toEqual({ deleted: ['a', 'b'], failed: [] });
    expect(calls.filter((c) => c.path.includes('DeletePasskey')).length).toBe(2);
  });

  it('deletes a Pascal-cased entry instead of reporting an empty account', async () => {
    const { req, callTo } = createMockRequest(routes({ Passkeys: [{ RawId: 'a', Name: 'Passkey 1' }] }));
    expect(await executeCapability(req, 'delete_passkey')).toEqual({ deleted: ['a'], failed: [] });
    expect(callTo('/api/passkey-management/DeletePasskey').json<{ rawId: string }>()).toEqual({ rawId: 'a' });
  });

  it('matches raw_id against a Pascal-cased entry', async () => {
    const { req } = createMockRequest(routes({ Passkeys: [{ RawId: 'a' }, { RawId: 'b' }] }));
    expect(await executeCapability(req, 'delete_passkey', { raw_id: 'b' })).toEqual({ deleted: ['b'], failed: [] });
  });

  it('refuses rather than deleting the wrong passkey when raw_id matches nothing', async () => {
    const { req, calls } = createMockRequest(routes({ passkeys: [{ rawId: 'a' }] }));
    await expect(executeCapability(req, 'delete_passkey', { raw_id: 'nope' })).rejects.toThrow('No passkey with rawId nope');
    expect(calls.some((c) => c.path.includes('DeletePasskey'))).toBe(false);
  });

  it('reports the failures when MyChart refuses a delete', async () => {
    const { req } = createMockRequest({
      ...routes({ passkeys: [{ rawId: 'a' }] }),
      '/api/passkey-management/DeletePasskey': () => jsonResponse({ success: false }, 400),
    });
    expect(await executeCapability(req, 'delete_passkey')).toEqual({ deleted: [], failed: ['a'] });
  });

  it('throws when an entry carries no usable id, rather than posting an empty one', async () => {
    const { req, calls } = createMockRequest(routes({ passkeys: [{ name: 'Passkey 1' }] }));
    await expect(executeCapability(req, 'delete_passkey')).rejects.toThrow('No passkeys are registered on this account.');
    expect(calls.some((c) => c.path.includes('DeletePasskey'))).toBe(false);
  });
});
