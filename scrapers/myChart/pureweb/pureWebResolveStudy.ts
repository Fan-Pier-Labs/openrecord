// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type * as tough from 'tough-cookie';
import { logger } from '../../../shared/logger';
import { createPureWebAppSessionUri, appSessionUriToWebSocketUrl, fetchPureWebAction } from './pureWebSession';
import {
  buildConnectSessionCommand,
  buildSearchFetchCommand,
  buildSessionModeCommands,
  extractResolvedStudy,
  parsePureWebMultipart,
  type PureWebResolvedStudy,
} from './pureWebProtocol';

// The server never answers (a stale accession, an instance that doesn't
// support this flow) rather than erroring, so this has to be a timeout, not
// an awaited close event.
const RESOLVE_TIMEOUT_MS = 20_000;

/**
 * Resolve the handoff's encrypted accession number to a `StudyInstanceUID` +
 * `DicomRepository` by opening PureWeb's RPC WebSocket and sending the
 * `ConnectSession`/`InitializeSessionStorage` handshake and the `SearchFetch`
 * command that does it. See [`README.md`](README.md) for why this can't be a
 * REST call.
 *
 * `cookieHeader` is attached to the WebSocket handshake where the runtime
 * supports it (Bun and React Native's `WebSocket` both accept a `headers`
 * constructor option; the standard browser `WebSocket` does not and instead
 * attaches the page's own cookies automatically).
 *
 * The wire sequence replays what the real client sends, in order: the
 * handshake, three session-mode commands, then `SearchFetch` only after the
 * server has announced its `SearchRepositories`. Frames are binary; the
 * session id is the `JSESSIONID` cookie's value. See [`README.md`](README.md).
 */
export async function resolvePureWebStudy(
  viewerOrigin: string,
  jar: tough.CookieJar,
): Promise<PureWebResolvedStudy | null> {
  const jsessionCookies = await jar.getCookies(viewerOrigin);

  const [actionJson, appSessionUri] = await Promise.all([
    fetchPureWebAction(viewerOrigin, jar),
    createPureWebAppSessionUri(viewerOrigin, jar),
  ]);
  const wsUrl = appSessionUriToWebSocketUrl(appSessionUri);
  const cookieHeader = jsessionCookies.map((c) => `${c.key}=${c.value}`).join('; ');
  const jsession = jsessionCookies.find((c) => c.key === 'JSESSIONID');
  if (!jsession) throw new Error('No JSESSIONID cookie for the PureWeb session');
  const sessionId = jsession.value;

  return new Promise((resolve, reject) => {
    // `WebSocket` with a `headers` option is a Bun/React Native extension,
    // not standard — see the doc comment above.
    const ws = new WebSocket(wsUrl, { headers: { Cookie: cookieHeader } } as unknown as string[]);
    let settled = false;
    let buffer = '';

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      ws.close();
      resolve(null);
    }, RESOLVE_TIMEOUT_MS);

    let handshakeAcked = false;
    let searchSent = false;

    ws.addEventListener('open', () => {
      // The server closes with 1003 ("Text messages not supported") on a
      // text frame — verified against one live instance — so every command
      // bundle has to go out as a binary frame even though its payload is
      // text. The handshake has to be its own frame, sent before
      // `SearchFetch`: the server has no session to resolve against
      // otherwise and never replies.
      ws.send(Buffer.from(buildConnectSessionCommand(viewerOrigin, sessionId), 'utf-8'));
    });

    ws.addEventListener('message', (event: MessageEvent) => {
      if (settled) return;
      // Replies are binary frames too, carrying the same text framing.
      const chunk =
        typeof event.data === 'string'
          ? event.data
          : Buffer.isBuffer(event.data)
            ? event.data.toString('utf-8')
            : Buffer.from(event.data as ArrayBuffer).toString('utf-8');
      if (!handshakeAcked) {
        handshakeAcked = true;
        for (const cmd of buildSessionModeCommands()) {
          ws.send(Buffer.from(cmd, 'utf-8'));
        }
        return;
      }
      buffer += chunk;
      // The real client only searches once the server has announced its
      // search repositories.
      if (!searchSent && chunk.includes('<key>SearchRepositories</key>')) {
        searchSent = true;
        ws.send(Buffer.from(buildSearchFetchCommand(actionJson, sessionId), 'utf-8'));
      }
      const study = extractResolvedStudy(parsePureWebMultipart(buffer));
      if (study) {
        settled = true;
        clearTimeout(timer);
        ws.close();
        resolve(study);
      }
    });

    ws.addEventListener('error', (event: Event) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      logger.debug('PureWeb WebSocket error:', event);
      reject(new Error('PureWeb WebSocket connection failed'));
    });

    ws.addEventListener('close', () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(null);
    });
  });
}
