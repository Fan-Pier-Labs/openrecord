// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * search_mycharts lists the fake-mychart sandbox only in openrecord's own apps
 * (a host with `searchFindsSandbox`, the desktop extension), never in what the
 * npm package ships to customers: its library, and its `mcp` command.
 */
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import './memfs';
import { setTestTransport } from '../../../../scrapers/http';
import { SANDBOX_INSTANCE, clearSandboxAvailabilityCache } from '../../../../scrapers/list-all-mycharts/searchDirectory';
import fixture from '../../../../scrapers/list-all-mycharts/__tests__/fixtures/directory-response.json';
import type { McpHost } from '../host';
import { TEST_HOST } from './host';

const { registerAllTools } = await import('../tools');

type Handler = (args: Record<string, unknown>) => Promise<{ content: Array<{ text: string }> }>;

async function search(host: McpHost, query: string): Promise<string[]> {
  let handler: Handler | undefined;
  const server = {
    registerTool: (name: string, _config: unknown, h: Handler) => {
      if (name === 'search_mycharts') handler = h;
    },
  } as unknown as McpServer;
  registerAllTools(server, host);
  const result = await handler!({ query });
  return (JSON.parse(result.content[0]!.text) as { matches: Array<{ slgId: string }> }).matches.map((m) => m.slgId);
}

const EXTENSION: McpHost = { ...TEST_HOST, searchFindsSandbox: true };
const NPM_MCP: McpHost = { app: 'cli-mcp', version: '0.0.0-test' };

function sandboxUp(up: boolean): void {
  setTestTransport((url) =>
    !url.includes('fake-mychart')
      ? Promise.resolve(new Response(JSON.stringify(fixture), { status: 200 }))
      : up
        ? Promise.resolve(new Response(null, { status: 308, headers: { Location: '/MyChart' } }))
        : Promise.reject(new Error('getaddrinfo ENOTFOUND')),
  );
}

beforeEach(() => clearSandboxAvailabilityCache());
afterEach(() => {
  setTestTransport(null);
  clearSandboxAvailabilityCache();
});

describe('search_mycharts and the sandbox', () => {
  it("lists it in openrecord's own apps while it is up", async () => {
    sandboxUp(true);
    expect((await search(EXTENSION, 'fake mychart'))[0]).toBe(SANDBOX_INSTANCE.slgId);
  });

  it("leaves it out in openrecord's own apps while it is down", async () => {
    sandboxUp(false);
    expect(await search(EXTENSION, 'fake mychart')).not.toContain(SANDBOX_INSTANCE.slgId);
  });

  it("never lists it in the npm package's mcp command", async () => {
    sandboxUp(true);
    for (const query of ['fake mychart', 'fake-mychart.fanpierlabs.com', 'test', 'springfield']) {
      expect(await search(NPM_MCP, query)).not.toContain(SANDBOX_INSTANCE.slgId);
    }
  });

  it('is turned on by the desktop extension and by nothing the npm package exports', async () => {
    const { MCPB_HOST } = await import('../../../claude-desktop-extension/src/host');
    expect(MCPB_HOST.searchFindsSandbox).toBe(true);
    const npm = await import('../../../npm-package/src/index');
    // Its entry is exported, as data; no search that lists it is.
    expect(Object.keys(npm).filter((name) => /search.*sandbox/i.test(name))).toEqual([]);
    expect(Object.keys(npm)).toContain('searchMyChartDirectory');
  });
});
