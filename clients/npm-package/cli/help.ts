// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * `--help` — what the CLI is and every flag it takes, followed by the
 * capability listing.
 *
 * This lives outside `cli.ts` for the same reason `capabilityActions.ts` does:
 * a test asserts that the default listing leads with the useful capabilities
 * and holds the rest back, and rendering the text should cost nothing beyond
 * importing this module.
 */

import { renderCapabilityList, type CapabilityListOptions } from './capabilityActions';

/**
 * The full help text.
 *
 * The flag sections are always shown in full — there are only a couple of dozen
 * flags and hiding one would just mean a reader failing to find it. What
 * `showAll` gates is the capability listing, which is fifty entries of wildly
 * uneven value; see `Capability.lessFrequentlyUsed`.
 */
export function renderCliHelp(options: CapabilityListOptions = {}): string {
  const lines: string[] = [
    '',
    '  mychart-cli — read and act on an Epic MyChart account from the terminal.',
    '',
    '  Usage:',
    '    mychart-cli --host <hostname>                         Scrape every category and print it',
    '    mychart-cli --host <hostname> --action <capability>   Run one capability, print JSON',
    '    mychart-cli --help [--show-all]                       This text',
    '    mychart-cli --list-capabilities [--show-all]          Just the capability listing',
    '    mychart-cli mcp                                       Run the MCP server over stdio (docs/mcp.md)',
    '    mychart-cli fake-mychart [--port <n>]                 Run a fake MyChart for your own tests (default port 4000)',
    '',
    '  Signing in:',
    '    --host <hostname>          MyChart hostname, e.g. mychart.example.org',
    '    --user <u> --pass <p>      Credentials; omit to look them up in the browser password stores',
    '    --read-login-from-browser  Force a browser password-store lookup (with or without --host)',
    '    --2fa <code>               Supply the 2FA code instead of being prompted for it',
    '    --no-cache                 Ignore the cached session cookies and log in fresh',
    '',
    "  Whose chart (accounts with proxy access to a family member's record):",
    '    --patient "<name>"         Assert the record this command is about; defaults to the account holder',
    '    --switch "<name>"          Change the record MyChart has active. The only command that does',
    '    --action list-proxies      Every record this account can reach',
    '',
    '  Running a capability:',
    '    --action <id>              Any id from the listing below',
    '    --arg name=value           A capability argument; repeat for each one',
    '',
    '  Public information, no account or credentials needed:',
    '    --action search_mycharts --arg query=uchealth        Find a health system\'s MyChart hostname',
    '    --action lookup_npi --arg npi=1234567893             A provider, by National Provider Identifier',
    '    --action search_npi_registry --arg last_name=Hibbert --arg state=IL',
    '    --host <hostname> --action hospital-info',
    '                               The health system behind a MyChart hostname: support lines, the',
    '                               bookable provider directory with clinic addresses, billing entities.',
    '                               --arg specialties=a,b limits the crawl; --arg include_providers=false skips it',
    '    --action list-mycharts [--output <file>]',
    '                               Every MyChart in Epic\'s directory as JSON, each login URL checked',
    '                               and corrected where Epic\'s points elsewhere. Takes a few minutes',
    '',
    '  The interactive actions, which prompt for whatever is not given as a flag:',
    '    --action send-message [--subject <s>] [--message <m>]',
    '    --action send-reply --conversation-id <id> [--message <m>]',
    '    --action keep-alive-test   Hold the session open, pinging KeepAlive until Ctrl+C',
    '',
    '  Older dashed spellings, still accepted — each is an alias for a registry capability:',
    '    --action get-imaging       Every imaging study, downloaded and decoded to JPEGs',
    '    --action get-thread --conversation-id <id>       One conversation\'s messages',
    '    --action delete-message --conversation-id <id>   Delete a conversation from the inbox',
    '    --action request-refill --arg medication_name=…  Refills (declared, not implemented)',
    '    --action list-proxies                            Patient records this account can reach',
    '',
    "  The account's own sign-in settings:",
    '    --set-up-passkey           Register a passkey and save it locally',
    '                               Named "OpenRecord" in MyChart; --arg name="…" overrides',
    '    --use-passkey              Log in with the saved passkey instead of a password',
    '    --list-passkeys            Passkeys registered on the account',
    '    --delete-passkey           Remove every passkey from the account',
    '    --set-up-totp              Turn on authenticator-app 2FA and save the secret',
    '    --use-saved-totp           Generate the 2FA code from the saved secret',
    '    --disable-totp             Turn authenticator-app 2FA back off',
    '',
    '  Other:',
    '    --output <dir>             Where downloaded images go (default ./imaging-output)',
    '    --mode <mode>              Output mode for reads: raw | standard | concise | json (default json)',
    '    --local                    Talk HTTP instead of HTTPS (for a local fake-mychart)',
    '    --save-clo                 Keep the raw CLO bytes alongside downloaded images',
    '    --show-all                 Include the less-frequently-used capabilities in the listing',
    renderCapabilityList(options),
  ];
  return lines.join('\n');
}
