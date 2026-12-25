// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * `downloadStudyEnabled` and `downloadZippedStudySettings` live under
 * `userInterfaceSettings`, not at the document root — verified against a
 * live instance, where a flat top-level read silently always saw `false`.
 */

import { describe, it, expect, afterEach } from 'bun:test';
import * as tough from 'tough-cookie';
import {
  appSessionUriToWebSocketUrl,
  createPureWebAppSessionUri,
  fetchPureWebAction,
  fetchPureWebClientSettings,
} from '../pureWebSession';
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

  it('throws on a non-200 answer', async () => {
    setTestTransport(async () => new Response('', { status: 403 }));
    await expect(fetchPureWebClientSettings('https://viewer.example.org', new tough.CookieJar())).rejects.toThrow(/answered 403/);
  });
});

describe('fetchPureWebAction', () => {
  it('returns the body verbatim, unparsed', async () => {
    const body = '{"AccessionNumber":"ENCRYPTED","encid":"x" }';
    setTestTransport(async () => new Response(body, { status: 200 }));
    expect(await fetchPureWebAction('https://viewer.example.org', new tough.CookieJar())).toBe(body);
  });

  it('throws on an empty body', async () => {
    setTestTransport(async () => new Response('', { status: 200 }));
    await expect(fetchPureWebAction('https://viewer.example.org', new tough.CookieJar())).rejects.toThrow(/answered 200/);
  });
});

describe('createPureWebAppSessionUri', () => {
  it('follows both <location> hops to the server-chosen URI', async () => {
    const posted: string[] = [];
    setTestTransport(async (url) => {
      posted.push(url);
      const location = url.endsWith('name=imageviewer')
        ? 'https://viewer.example.org/pureweb/app/unix:0.0/1/42'
        : 'https://viewer.example.org/pureweb/app/unix:0.0/1/42/1';
      return new Response(`<Target><location>${location}</location></Target>`, { status: 200 });
    });

    const uri = await createPureWebAppSessionUri('https://viewer.example.org', new tough.CookieJar());
    expect(uri).toBe('https://viewer.example.org/pureweb/app/unix:0.0/1/42/1');
    expect(posted).toEqual([
      'https://viewer.example.org/pureweb/app?name=imageviewer',
      'https://viewer.example.org/pureweb/app/unix:0.0/1/42',
    ]);
  });

  it('throws when the answer carries no <location>', async () => {
    setTestTransport(async () => new Response('<Target></Target>', { status: 200 }));
    await expect(createPureWebAppSessionUri('https://viewer.example.org', new tough.CookieJar())).rejects.toThrow(/no <location>/);
  });

  it('throws when a hop fails', async () => {
    setTestTransport(async () => new Response('', { status: 500 }));
    await expect(createPureWebAppSessionUri('https://viewer.example.org', new tough.CookieJar())).rejects.toThrow(/answered 500/);
  });
});

describe('appSessionUriToWebSocketUrl', () => {
  it('swaps the scheme and inserts /ws after /pureweb', () => {
    expect(appSessionUriToWebSocketUrl('https://viewer.example.org/pureweb/app/unix:0.0/1/42/1')).toBe(
      'wss://viewer.example.org/pureweb/ws/app/unix:0.0/1/42/1',
    );
  });
});
