// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, expect, test } from 'bun:test';
import {
  buildConnectSessionCommand,
  buildSearchFetchCommand,
  buildSessionModeCommands,
  extractResolvedStudy,
  parsePureWebMultipart,
} from '../pureWebProtocol';

// Synthetic — shaped exactly like one live instance's captured frame, but
// every identifier (UIDs, repository name) is made up for the test.
function sessionStorageFrame(searchResultsJson: string): string {
  const value = `${searchResultsJson}\n`;
  return (
    '\r\n--012345678901234567890123456789\r\n' +
    `Content-Length: ${value.length}\r\n` +
    'Content-Description: SessionStorage\r\n' +
    'Content-Type: text/xml\r\n\r\n' +
    '<?xml version="1.0"?>\n' +
    '<typeless:Root typeless:OrderedChildName="SessionStorageParams" xmlns:typeless="http://calgaryscientific.com/typeless/2008">\n' +
    '    <SessionStorageParams>\n' +
    `        <value><![CDATA[${value}]]></value>\n` +
    '        <key>SearchResults</key>\n' +
    '        <action>set</action>\n' +
    '        <suppressId><![CDATA[]]></suppressId>\n' +
    '    </SessionStorageParams>\n' +
    '</typeless:Root>\n' +
    '--012345678901234567890123456789--\r\n'
  );
}

describe('parsePureWebMultipart', () => {
  test('splits a multipart frame into its parts', () => {
    const frame = sessionStorageFrame('{"error":{},"list":[]}');
    const parts = parsePureWebMultipart(frame);
    expect(parts).toHaveLength(1);
    expect(parts[0]!.description).toBe('SessionStorage');
    expect(parts[0]!.contentType).toBe('text/xml');
    expect(parts[0]!.body).toContain('SearchResults');
  });

  test('returns no parts for a frame with no boundary', () => {
    expect(parsePureWebMultipart('not a multipart frame')).toEqual([]);
  });

  test('skips the trailing boundary terminator', () => {
    const frame = sessionStorageFrame('{"error":{},"list":[]}');
    const parts = parsePureWebMultipart(frame);
    // The `--boundary--` closing marker is not itself a part.
    expect(parts.every((p) => p.description.length > 0)).toBe(true);
  });
});

describe('buildSearchFetchCommand', () => {
  test('embeds the search parameters and session id verbatim', () => {
    const xml = buildSearchFetchCommand('{"AccessionNumber":"abc123","encid":"epic"}', 'SESSION-ID-1');
    expect(xml).toContain('<__Type>SearchFetch</__Type>');
    expect(xml).toContain('<SearchParameters>{"AccessionNumber":"abc123","encid":"epic"}</SearchParameters>');
    expect(xml).toContain('<SessionId>SESSION-ID-1</SessionId>');
  });

  test('escapes XML metacharacters in both fields', () => {
    const xml = buildSearchFetchCommand('{"a":"<b>&"}', 'id&1');
    expect(xml).toContain('{"a":"&lt;b&gt;&amp;"}');
    expect(xml).toContain('id&amp;1');
  });
});

describe('buildConnectSessionCommand', () => {
  test('carries the server address and the session id', () => {
    const xml = buildConnectSessionCommand('https://viewer.example.org', 'SESSION&1');
    expect(xml).toContain('<ServerAddress>https://viewer.example.org:443</ServerAddress>');
    expect(xml).toContain('<__Type>InitializeSessionStorage</__Type><SessionId>SESSION&amp;1</SessionId>');
  });
});

describe('buildSessionModeCommands', () => {
  test('is one <commands> frame per step, in the real client order', () => {
    const frames = buildSessionModeCommands();
    expect(frames.map((f) => /<__Type>(\w+)<\/__Type>/.exec(f)?.[1])).toEqual(['SetMetadataMode', 'DisableLoupe', 'UpdateSequenceId']);
    expect(frames.every((f) => f.startsWith('<commands>') && f.endsWith('</commands>'))).toBe(true);
  });
});

describe('extractResolvedStudy', () => {
  test('skips a SearchResults part whose value is not JSON', () => {
    const body = '<SessionStorageParams><value><![CDATA[not json]]></value><key>SearchResults</key></SessionStorageParams>';
    expect(extractResolvedStudy([{ description: 'SessionStorage', contentType: 'text/xml', body }])).toBeNull();
  });

  test('returns null when the study lacks a UID or repository', () => {
    const frame = sessionStorageFrame('{"list":[{"StudyInstanceUID":"1.2.3"}]}');
    expect(extractResolvedStudy(parsePureWebMultipart(frame))).toBeNull();
  });

  test('finds the resolved study in the SearchResults part', () => {
    const frame = sessionStorageFrame(
      '{"error":{},"list":[{"StudyInstanceUID":"1.2.3.4.5","RepositoryName":"TEST-PACS"}]}',
    );
    const resolved = extractResolvedStudy(parsePureWebMultipart(frame));
    expect(resolved).toEqual({ studyInstanceUID: '1.2.3.4.5', dicomRepository: 'TEST-PACS' });
  });

  test('returns null for an empty result list (no study resolved)', () => {
    const frame = sessionStorageFrame('{"error":{},"list":[]}');
    expect(extractResolvedStudy(parsePureWebMultipart(frame))).toBeNull();
  });

  test('returns null when no part carries SearchResults', () => {
    const otherFrame =
      '\r\n--boundary\r\nContent-Length: 2\r\nContent-Description: SequenceId\r\nContent-Type: text/plain\r\n\r\n1\r\n--boundary--\r\n';
    expect(extractResolvedStudy(parsePureWebMultipart(otherFrame))).toBeNull();
  });

  test('reads SearchResults from its own block when other params precede it', () => {
    const block = (key: string, value: string) =>
      `<SessionStorageParams><value><![CDATA[${value}]]></value><key>${key}</key><action>set</action></SessionStorageParams>`;
    const body = block('SearchParameters', '{"a":1}') + block('SearchResults', '{"list":[{"StudyInstanceUID":"1.2.3","RepositoryName":"REPO"}]}');
    expect(extractResolvedStudy([{ description: 'SessionStorage', contentType: 'text/xml', body }])).toEqual({
      studyInstanceUID: '1.2.3',
      dicomRepository: 'REPO',
    });
  });
});
