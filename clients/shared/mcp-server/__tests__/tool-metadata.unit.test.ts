// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Every registered tool carries a human-readable title, in both of the places
 * MCP puts one.
 *
 * `Tool.title` is the current field; `ToolAnnotations.title` is the original.
 * Clients disagree about which they read, and a missing one is invisible from
 * here — the tool simply lists under its snake_case id in whichever client
 * reads the field that was left out. This file is the thing that notices.
 *
 * It covers both halves of the registry: the tools hand-written in `tools.ts`
 * (account setup and the MCPB-specific credential management) and the ones
 * derived from `clients/shared/capabilities/`, where the title comes from the registry
 * entry and must arrive unaltered.
 */

import { describe, expect, test } from 'bun:test';
import { TEST_HOST } from './host';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerAllTools } from '../tools';
import { CAPABILITIES } from '../../capabilities';
import { registerBrowserImportTools } from '../../../claude-desktop-extension/src/browser-import-tools';

type Config = {
  title?: string;
  description?: string;
  annotations?: { title?: string; readOnlyHint?: boolean; openWorldHint?: boolean };
};

function captureTools(): Map<string, Config> {
  const tools = new Map<string, Config>();
  const server = {
    registerTool: (name: string, config: Config) => {
      tools.set(name, config);
    },
  } as unknown as McpServer;
  registerAllTools(server, { ...TEST_HOST, registerExtraTools: registerBrowserImportTools });
  return tools;
}

const tools = captureTools();

describe('tool metadata', () => {
  test('every tool has a title in both MCP locations, and they agree', () => {
    const missing: string[] = [];
    for (const [name, config] of tools) {
      if (!config.title?.trim() || config.annotations?.title !== config.title) missing.push(name);
    }
    expect(missing).toEqual([]);
  });

  test('every tool has a description', () => {
    const missing = [...tools].filter(([, c]) => !c.description?.trim()).map(([name]) => name);
    expect(missing).toEqual([]);
  });

  test('a title is a label, not the tool id repeated back', () => {
    for (const [name, config] of tools) {
      expect(config.title).not.toBe(name);
    }
  });

  test('capability tools take their title from the registry, unchanged', () => {
    for (const capability of CAPABILITIES) {
      expect(tools.get(capability.id)?.title).toBe(capability.title);
    }
  });

  test('the hand-written account tools are titled too', () => {
    // Named explicitly: these are the ones no registry entry can supply a
    // title for, so nothing else in the suite would notice one going missing.
    for (const name of [
      'list_accounts',
      'get_setup_widget',
      'get_hospital_info',
      'setup_account',
      'import_browser_passwords',
      'connect_imported_account',
      'complete_2fa',
      'disconnect_account',
      'check_pending_call',
    ]) {
      expect(tools.get(name)?.title).toBeTruthy();
    }
  });

  test('every tool declares whether it is read-only', () => {
    for (const [, config] of tools) {
      expect(typeof config.annotations?.readOnlyHint).toBe('boolean');
    }
  });

  test('no description hands a response field standing to direct the model', () => {
    // A `message` field is text to relay to the patient, and several of them
    // interpolate strings that came off the portal. A description that tells
    // the model to do what one says turns any of those into an instruction
    // channel, and makes a tool documented as changing nothing carry a payload
    // whose whole purpose is a state change one turn later. Say what the tool
    // wants done, and gate it on a structured field.
    const delegating = [...tools]
      .filter(([, c]) => /\b(do|follow) what the `?\w+`? field says\b/i.test(c.description ?? ''))
      .map(([name]) => name);
    expect(delegating).toEqual([]);
  });
});
