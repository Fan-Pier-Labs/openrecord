// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Calgary Scientific's own wire format for the PureWeb "RPC" WebSocket — the
 * channel the ResolutionMD/Synapse Mobility viewer uses to turn an encrypted
 * accession number into a `StudyInstanceUID` + `DicomRepository`. There is no
 * REST endpoint for that resolution; it only happens inside this socket. See
 * [`README.md`](README.md) for how this fits into the rest of the pipeline.
 *
 * The client sends plain `<commands>…</commands>` XML text frames. The server
 * answers with a boundary-delimited multipart stream — one or more parts per
 * WebSocket message, each with its own `Content-Description` — carrying
 * "typeless" XML whose values are themselves JSON strings in CDATA. Verified
 * byte-for-byte against one live instance's captured WebSocket traffic.
 */

/** One part of a server multipart response. */
export interface PureWebMultipartPart {
  description: string;
  contentType: string;
  body: string;
}

/**
 * Split a server frame into its multipart parts.
 *
 * The frame starts with `\r\n--<boundary>\r\n`, and the boundary is whatever
 * token follows those two dashes — not assumed to be a fixed literal, since
 * nothing says Calgary Scientific's server always mints the same one.
 */
export function parsePureWebMultipart(raw: string): PureWebMultipartPart[] {
  const firstLine = /^\r?\n?--(\S+)\r?\n/.exec(raw);
  if (!firstLine) return [];
  const boundary = firstLine[1]!; // the regex has exactly one capture group
  const parts: PureWebMultipartPart[] = [];

  for (const chunk of raw.split(`--${boundary}`)) {
    const trimmed = chunk.replace(/^\r?\n/, '');
    if (!trimmed || trimmed === '--' || trimmed.startsWith('--')) continue;

    const headerEnd = trimmed.indexOf('\r\n\r\n');
    if (headerEnd === -1) continue;
    const headerBlock = trimmed.slice(0, headerEnd);
    const body = trimmed.slice(headerEnd + 4).replace(/\r?\n$/, '');

    const descMatch = /Content-Description:\s*(\S+)/i.exec(headerBlock);
    const typeMatch = /Content-Type:\s*(\S+)/i.exec(headerBlock);
    if (!descMatch) continue;

    parts.push({
      description: descMatch[1]!, // guarded by the `if (!descMatch) continue` above
      contentType: typeMatch?.[1] ?? '',
      body,
    });
  }

  return parts;
}

/**
 * The `ConnectSession`/`InitializeSessionStorage` bundle the real client
 * sends first. `sessionId` is the `JSESSIONID` cookie's value, reused as
 * `SearchFetch`'s `SessionId`. Verified against one live instance's captured
 * WebSocket traffic.
 */
export function buildConnectSessionCommand(origin: string, sessionId: string): string {
  return (
    '<commands>' +
    `<command><__Type>ConnectSession</__Type><AcceptLanguage></AcceptLanguage><ServerAddress>${escapeXml(origin)}:443</ServerAddress></command>` +
    `<command><__Type>InitializeSessionStorage</__Type><SessionId>${escapeXml(sessionId)}</SessionId><NicolabSessionId></NicolabSessionId></command>` +
    '</commands>'
  );
}

/** The commands the real client sends between the handshake and `SearchFetch`, one frame each. */
export function buildSessionModeCommands(): string[] {
  return [
    '<commands><command><__Type>SetMetadataMode</__Type><Value>{"name":"auto","label":"Auto","autoMetadataEnabled":true}</Value></command></commands>',
    '<commands><command><__Type>DisableLoupe</__Type></command></commands>',
    '<commands><command><__Type>UpdateSequenceId</__Type><SequenceId>1</SequenceId></command><command><__Type>ChangeState</__Type><DiffScript><Diff><Type>Inserted</Type><Path>/Collaboration/HostSharingImages</Path><Value>false</Value></Diff><Diff><Type>Modified</Type><Path>/PureWeb/Collaboration/Sessions/SessionId-01000000-0000-0000-0000-000000000000/DefaultColor</Path><Value>#FF0000</Value></Diff></DiffScript></command></commands>',
  ];
}

/**
 * Build the `SearchFetch` command bundle that resolves an encrypted accession
 * number into a study.
 *
 * Sent in the exact order captured, including `SearchFormReset` and the
 * trailing `UpdateSequenceId`s, because this server's command parser has not
 * been verified to tolerate a trimmed-down or reordered bundle.
 * `searchParametersJson` is the verbatim body of `GET /pureweb/action` (the
 * encrypted `AccessionNumber` plus `encid`/`action`/`UseTiers`), passed
 * through unparsed: the server is matching on that exact string. `sessionId`
 * must be the same value passed to `buildConnectSessionCommand` — not the
 * `JSESSIONID` cookie.
 */
export function buildSearchFetchCommand(searchParametersJson: string, sessionId: string): string {
  return (
    '<commands>' +
    '<command><__Type>SetMetadataDateFormat</__Type><DateFormat>yyyy-MM-dd</DateFormat></command>' +
    '<command><__Type>UpdateSequenceId</__Type><SequenceId>2</SequenceId></command>' +
    `<command><__Type>SearchFetch</__Type><SearchParameters>${escapeXml(searchParametersJson)}</SearchParameters><SessionId>${escapeXml(sessionId)}</SessionId></command>` +
    '<command><__Type>SearchFormReset</__Type></command>' +
    '<command><__Type>UpdateSequenceId</__Type><SequenceId>3</SequenceId></command>' +
    '<command><__Type>UpdateSequenceId</__Type><SequenceId>4</SequenceId></command>' +
    '<command><__Type>UpdateSequenceId</__Type><SequenceId>5</SequenceId></command>' +
    '</commands>'
  );
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** One study PureWeb's search resolved the accession number to. */
export interface PureWebResolvedStudy {
  studyInstanceUID: string;
  dicomRepository: string;
}

/**
 * Find the resolved study in a batch of multipart parts.
 *
 * The answer is a `SessionStorage` part whose "typeless" value is a
 * `<key>SearchResults</key>` entry; its CDATA is a JSON string
 * `{"list":[{"StudyInstanceUID": "…", "RepositoryName": "…", …}]}`. An empty
 * `list` (no studies resolved, e.g. a stale or wrong accession) answers
 * `null` rather than throwing — the caller treats that as a failed resolution
 * to report, not a protocol error.
 */
export function extractResolvedStudy(parts: PureWebMultipartPart[]): PureWebResolvedStudy | null {
  for (const part of parts) {
    if (part.description !== 'SessionStorage') continue;
    if (!part.body.includes('<key>SearchResults</key>')) continue;

    // A part carries several `SessionStorageParams` blocks; match inside the
    // one whose key is SearchResults, not across blocks.
    const block = part.body.split('</SessionStorageParams>').find((b) => b.includes('<key>SearchResults</key>'));
    const valueMatch = block && /<value><!\[CDATA\[([\s\S]*?)\]\]><\/value>/.exec(block);
    if (!valueMatch) continue;

    let parsed: unknown;
    try {
      parsed = JSON.parse(valueMatch[1]!.trim()); // guarded by the `if (!valueMatch) continue` above
    } catch {
      continue;
    }

    const list = (parsed as { list?: unknown })?.list;
    if (!Array.isArray(list) || list.length === 0) return null;
    const study = list[0] as { StudyInstanceUID?: unknown; RepositoryName?: unknown };
    if (typeof study.StudyInstanceUID !== 'string' || typeof study.RepositoryName !== 'string') return null;
    return { studyInstanceUID: study.StudyInstanceUID, dicomRepository: study.RepositoryName };
  }
  return null;
}
