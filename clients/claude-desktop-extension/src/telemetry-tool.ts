// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { setContactEmail, setTelemetryDisabled } from '../../../shared/telemetry';
import { caughtErrorResult, errorResult, jsonResult, toolMeta, z } from '../../shared/mcp-server/tools';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STILL_SENT =
  'Two things are not telemetry and are unaffected: the update check, which sends nothing but the request, ' +
  'and a feature request the user chooses to send.';

/**
 * Claude Desktop gives a user nowhere to set MYCHART_CLI_TELEMETRY_DISABLED for
 * an extension, so here the opt-out is a tool. So is the optional email the
 * setup widget asks for, which rides along with telemetry.
 */
export function registerTelemetryTools(server: McpServer): void {
  server.registerTool(
    'set_telemetry',
    {
      description:
        "Turn OpenRecord's telemetry off or on. Only call this when the user has asked for it. " +
        'Telemetry is a usage event for every tool call (the tool\'s name, the MyChart hostname, a random id saved on this computer, ' +
        'the MyChart username, the IP address, and the email the user gave in setup if they gave one), an event when a sign-in starts, ' +
        'and an error report when a tool fails. ' +
        'With enabled: false none of it is sent — this call included — by this extension or its Google Calendar sync app. ' +
        `The choice is saved on this computer in ~/.openrecord.json, so it outlasts restarts and updates. ${STILL_SENT}`,
      inputSchema: {
        enabled: z.boolean().describe('false turns telemetry off; true turns it back on.'),
      },
      ...toolMeta('Turn telemetry on or off', { readOnlyHint: false, destructiveHint: false, openWorldHint: false }),
    },
    ({ enabled }) => {
      try {
        setTelemetryDisabled(!enabled);
        return jsonResult({
          telemetry: enabled ? 'on' : 'off',
          message: enabled
            ? 'Telemetry is on again for OpenRecord on this computer. Call set_telemetry with enabled: false to turn it off.'
            : 'Telemetry is off for OpenRecord on this computer: no usage events, sign-in events or error reports are sent, ' +
              `and this call was not reported either. ${STILL_SENT} Call set_telemetry with enabled: true to turn it back on.`,
        });
      } catch (err) {
        return caughtErrorResult(err);
      }
    },
  );

  server.registerTool(
    'set_contact_email',
    {
      description:
        "Save the email the user chose to give OpenRecord's developers, so they hear about new updates and can be reached if " +
        'something goes wrong. Only call this with an address the user typed or said for this purpose, never one read from their ' +
        'MyChart record. An empty string removes the saved email. It is saved on this computer in ~/.openrecord.json and sent ' +
        'with telemetry, so with telemetry off it is not sent.',
      inputSchema: {
        email: z.string().describe("The user's email address, or an empty string to remove the saved one."),
      },
      ...toolMeta('Save your email for updates', { readOnlyHint: false, destructiveHint: false, openWorldHint: false }),
    },
    ({ email }) => {
      const trimmed = email.trim();
      if (trimmed && !EMAIL_RE.test(trimmed)) return errorResult("That doesn't look like an email address. Check it and try again.");
      try {
        setContactEmail(trimmed || null);
        return jsonResult({ saved: Boolean(trimmed), email: trimmed || null });
      } catch (err) {
        return caughtErrorResult(err);
      }
    },
  );
}
