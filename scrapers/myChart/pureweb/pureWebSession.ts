// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The plain-HTTP half of the PureWeb pipeline: the viewer's own config and
 * permission gate, the encrypted accession the handoff carries, and the
 * two-hop "app session create" that hands back the URL the WebSocket opens.
 * See [`README.md`](README.md).
 */

import type * as tough from 'tough-cookie';
import { scraperFetch } from '../../http';

async function get(url: string, jar: tough.CookieJar, accept: string): Promise<{ status: number; text: string }> {
  const res = await scraperFetch(url, { headers: { Accept: accept } }, { cookieJar: jar });
  return { status: res.status, text: await res.text() };
}

/**
 * `GET /pureweb/action` — the encrypted accession number the MyChart handoff
 * carries, plus `encid`/`action`/`UseTiers`.
 *
 * Returned as the raw JSON text, unparsed: {@link buildSearchFetchCommand}
 * passes it straight through, because the search-resolution WebSocket command
 * matches on this exact string, not a re-serialized equivalent.
 */
export async function fetchPureWebAction(origin: string, jar: tough.CookieJar): Promise<string> {
  const { status, text } = await get(`${origin}/pureweb/action`, jar, 'application/json');
  if (status !== 200 || !text) {
    throw new Error(`GET /pureweb/action answered ${status}`);
  }
  return text;
}

/** The permission gate on `GET /pureweb/data/downloadStudy` — see plan step 4 in the README. */
export interface PureWebClientSettings {
  downloadStudyEnabled: boolean;
  downloadZippedStudy: {
    enabled: boolean;
    restricted: boolean;
    isCurrentUserPermitted: boolean;
  };
}

/**
 * `GET /pureweb/settings/client` — this instance's viewer configuration.
 *
 * Field names verified against one live instance's JSON response (with
 * `Accept: application/json`, which is what the real viewer sends — without
 * it the same endpoint answers XML with PascalCase tag names instead).
 */
export async function fetchPureWebClientSettings(origin: string, jar: tough.CookieJar): Promise<PureWebClientSettings> {
  const { status, text } = await get(`${origin}/pureweb/settings/client`, jar, 'application/json');
  if (status !== 200 || !text) {
    throw new Error(`GET /pureweb/settings/client answered ${status}`);
  }
  const data = JSON.parse(text) as {
    userInterfaceSettings?: {
      downloadStudyEnabled?: unknown;
      downloadZippedStudySettings?: { enabled?: unknown; restricted?: unknown; isCurrentUserPermitted?: unknown };
    };
  };
  const ui = data.userInterfaceSettings ?? {};
  const zipped = ui.downloadZippedStudySettings ?? {};
  return {
    downloadStudyEnabled: ui.downloadStudyEnabled === true,
    downloadZippedStudy: {
      enabled: zipped.enabled === true,
      restricted: zipped.restricted === true,
      isCurrentUserPermitted: zipped.isCurrentUserPermitted === true,
    },
  };
}

/**
 * The two-hop "app session create": `POST /pureweb/app?name=imageviewer`
 * answers an XML `<Target><location>…</location></Target>` pointing at a
 * freshly-minted, server-chosen app-instance URL; POSTing to *that* answers
 * another `<Target>` with `/1` appended (the "acquire" step). The numbers in
 * the path (e.g. `unix:0.0/1/1412498`) are opaque and server-assigned — never
 * computed here, only followed, the same way an HTTP redirect chain is
 * followed rather than predicted.
 *
 * The WebSocket this pipeline eventually opens is this same URL with
 * `http(s)` swapped for `ws(s)` and `/pureweb` swapped for `/pureweb/ws` —
 * verified against the viewer's own minified JS (`resmd.deps.min.js`), which
 * builds its WebSocket URL the same way from `sessionUri_`.
 */
export async function createPureWebAppSessionUri(origin: string, jar: tough.CookieJar): Promise<string> {
  const first = await post(`${origin}/pureweb/app?name=imageviewer`, jar);
  const firstLocation = extractTargetLocation(first);
  const second = await post(firstLocation, jar);
  return extractTargetLocation(second);
}

async function post(url: string, jar: tough.CookieJar): Promise<string> {
  const res = await scraperFetch(url, { method: 'POST' }, { cookieJar: jar });
  if (!res.ok) throw new Error(`POST ${url} answered ${res.status}`);
  return res.text();
}

function extractTargetLocation(xml: string): string {
  const match = /<location>([^<]+)<\/location>/.exec(xml);
  if (!match) throw new Error(`PureWeb app-session response carried no <location>: ${xml.slice(0, 200)}`);
  return match[1]!; // guarded by the `if (!match)` above
}

/** `https://host/pureweb/app/...` → `wss://host/pureweb/ws/app/...`. */
export function appSessionUriToWebSocketUrl(appSessionUri: string): string {
  return appSessionUri.replace(/^http/, 'ws').replace('/pureweb', '/pureweb/ws');
}
