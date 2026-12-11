// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * `downloadStudyEnabled` and `downloadZippedStudySettings` live under
 * `userInterfaceSettings`, not at the document root — verified against a
 * live instance, where a flat top-level read silently always saw `false`.
 */

import { describe, it, expect, afterEach } from 'bun:test';
import * as tough from 'tough-cookie';
import { fetchPureWebClientSettings } from '../pureWebSession';
import { setTestTransport } from '../../../http';

afterEach(() => setTestTransport(null));

describe('fetchPureWebClientSettings', () => {
  it('reads the permission gate from under userInterfaceSettings', async () => {
    setTestTransport(async () =>
      new Response(
        JSON.stringify({
          stickySessionName: 'h',
          userInterfaceSettings: {
            downloadStudyEnabled: false,
            downloadZippedStudySettings: { enabled: true, restricted: false, isCurrentUserPermitted: true, permittedRoles: [] },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const settings = await fetchPureWebClientSettings('https://viewer.example.org', new tough.CookieJar());
    expect(settings).toEqual({
      downloadStudyEnabled: false,
      downloadZippedStudy: { enabled: true, restricted: false, isCurrentUserPermitted: true },
    });
  });

  it('defaults to false when userInterfaceSettings is absent', async () => {
    setTestTransport(async () => new Response(JSON.stringify({ stickySessionName: 'h' }), { status: 200 }));

    const settings = await fetchPureWebClientSettings('https://viewer.example.org', new tough.CookieJar());
    expect(settings.downloadZippedStudy.isCurrentUserPermitted).toBe(false);
  });
});
