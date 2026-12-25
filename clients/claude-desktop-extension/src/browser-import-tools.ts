// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { caughtErrorResult, connectWithPassword, errorResult, jsonResult, toolMeta, z } from '../../shared/mcp-server/tools';
import { releaseImportedCandidate, scanBrowserPasswords, takeImportedCandidates } from './browser-import';
import { FULL_DISK_ACCESS_STEPS } from './full-disk-access';

/**
 * Reading the browser's saved passwords is the extension's alone: the code that
 * decrypts a browser's password store is what an npm malware scanner flags, so
 * it stays out of the mychart-cli package and `mychart-cli mcp`.
 */
export function registerBrowserImportTools(server: McpServer): void {
  server.registerTool(
    'import_browser_passwords',
    {
      description:
        "Scan this machine's browser password stores (Chrome, Arc, Brave, Edge, Firefox) for MyChart logins the user has already saved, so they do not have to type a password. " +
        'Read-only, and it may raise the OS keychain permission prompt. ' +
        'Returns only accounts confirmed to be MyChart portals — a known Epic instance, or one whose login page was verified. ' +
        'Passwords are NEVER returned: each entry carries an opaque `import_id`. Show the list to the user, let them choose, then call connect_imported_account with the chosen id.',
      inputSchema: {
        check_unknown_hosts: z
          .boolean()
          .optional()
          .describe('Default true. When false, no network requests are made and only hostnames already in the bundled MyChart directory are returned.'),
      },
      ...toolMeta('Find MyChart logins saved in the browser', { readOnlyHint: true, openWorldHint: true }),
    },
    async ({ check_unknown_hosts }) => {
      try {
        const scan = await scanBrowserPasswords({ probeUnknownHosts: check_unknown_hosts ?? true });

        if (!scan.supported) {
          return jsonResult({ supported: false, message: 'Reading browser password stores is only supported on macOS and Windows.' });
        }
        // Ahead of the empty case: with a browser blocked, "none found" is not known to be true.
        const blockedNote = scan.blocked_browsers.length
          ? `macOS blocked reading saved passwords from ${scan.blocked_browsers.join(', ')}, so any MyChart logins there are missing. ` +
            `To include them, the user must: ${FULL_DISK_ACCESS_STEPS.join(' ')} Relay these steps to the user; you cannot change this setting for them.`
          : '';
        if (scan.accounts.length === 0) {
          return jsonResult({
            ...scan,
            message: blockedNote ||
              "No saved MyChart logins were confirmed in this machine's browsers. Set the account up with setup_account instead. " +
              'If the user believes they have one saved, their portal may have been unreachable just now — this tool can be run again later.',
          });
        }

        return jsonResult({
          ...scan,
          message:
            'Show the user these accounts and ask which to connect. Call connect_imported_account with the chosen import_id. ' +
            'Ids expire 10 minutes after the scan; run this tool again if that happens.' +
            (blockedNote ? ` ${blockedNote}` : ''),
        });
      } catch (err) {
        return caughtErrorResult(err);
      }
    },
  );

  server.registerTool(
    'connect_imported_account',
    {
      description:
        'Log into a MyChart account discovered by import_browser_passwords, using the password already saved in the browser, and save it for future calls. ' +
        'Only call this for an entry the user explicitly chose. When several browsers saved different passwords for the login, each is tried until one is accepted. ' +
        'Same outcomes as setup_account: `logged_in`, `need_2fa` (call complete_2fa next), or `invalid_login` (every saved password is stale — ask the user for the current one and use setup_account).',
      inputSchema: {
        import_id: z.string().describe('The import_id of the chosen entry from import_browser_passwords.'),
      },
      ...toolMeta('Connect an account found in the browser', { readOnlyHint: false, destructiveHint: false, openWorldHint: true }),
    },
    async ({ import_id }) => {
      const candidates = takeImportedCandidates(import_id);
      const candidate = candidates?.[0];
      if (!candidates || !candidate) {
        return errorResult('That import_id is unknown or has expired (10-minute TTL). Call import_browser_passwords again.');
      }
      if (!candidate.user) {
        return errorResult(`The saved credential for ${candidate.hostname} has no username. Ask the user for it and call setup_account.`);
      }

      const result = await connectWithPassword(candidate.hostname, candidate.user, candidates.map((c) => c.pass!));
      // Keep the credential only while it is still needed: a 2FA flow has
      // already copied it into the pending-login record.
      releaseImportedCandidate(import_id);
      return result;
    },
  );
}
