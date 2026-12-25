// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The `Account security` group.
 *
 * `account` kind: these change how the patient logs in, so no client offers
 * them to a model. They are reachable from the CLI's flags, the desktop
 * extension's setup surface and the mobile app's settings screen.
 */

import { setupPasskey, listPasskeys, deletePasskey, passkeyRawId, PASSKEY_NAME_MAX_LENGTH } from '../../../../scrapers/myChart/auth/setupPasskey';
import { serializeCredential } from '../../../../scrapers/myChart/auth/softwareAuthenticator';
import { setupTotp, disableTotp } from '../../../../scrapers/myChart/auth/setupTotp';
import { CodedError } from '../../../../shared/detailedError';
import { optStr } from '../args';
import type { CapabilityImpl } from '../types';

/**
 * What a passkey this product registers is called in MyChart's security
 * settings. MyChart's own default is "Passkey 2", which a patient auditing
 * their account cannot tell from the ones they added on a phone or a laptop —
 * and so cannot confidently revoke. Every client registers under this name
 * unless it passes its own.
 */
export const DEFAULT_PASSKEY_NAME = 'OpenRecord';

export const ACCOUNT_SECURITY_CAPABILITIES: readonly CapabilityImpl[] = [
  {
    id: 'register_passkey',
    title: 'Register a passkey',
    description: `Register a passkey on this MyChart account so future logins skip the password and the 2FA prompt. It is listed in MyChart's security settings as "${DEFAULT_PASSKEY_NAME}" unless a name is given.`,
    kind: 'account',
    group: 'Account security',
    // The whole group is a sign-in setting rather than a chart operation, and
    // the CLI drives all five from dedicated flags (`--set-up-passkey`,
    // `--set-up-totp`, …) that the help text lists in their own section.
    lessFrequentlyUsed: true,
    params: [{
      name: 'name',
      type: 'string',
      description: `What the passkey is called in MyChart's security settings, so the patient can tell it from their own and revoke the right one. Up to ${PASSKEY_NAME_MAX_LENGTH} characters. Defaults to "${DEFAULT_PASSKEY_NAME}".`,
    }],
    run: async (request, args, ctx) => {
      const name = optStr(args, 'name') || DEFAULT_PASSKEY_NAME;
      // No failure check: setupPasskey throws a coded error for each of its
      // failure modes. This used to characterise a bare null itself, and told
      // the patient their instance disables portal passkey registration when
      // what had actually failed was the CSRF step — see issue #669.
      const credential = await setupPasskey(request, name);
      const serialized = serializeCredential(credential);
      await ctx?.savePasskey?.(serialized);
      // `name` is what the patient will look for in MyChart's security
      // settings, so the caller gets to say it back to them.
      return { registered: true, saved: !!ctx?.savePasskey, name };
    },
  },
  {
    id: 'list_passkeys',
    title: 'List passkeys',
    description: 'List the passkeys registered on this MyChart account.',
    kind: 'account',
    group: 'Account security',
    lessFrequentlyUsed: true,
    params: [],
    run: async (request) => {
      const passkeys = await listPasskeys(request);
      if (!passkeys) throw new Error('MyChart would not list passkeys for this account.');
      return { count: passkeys.length, passkeys };
    },
  },
  {
    id: 'delete_passkey',
    title: 'Delete passkeys',
    description: 'Delete a passkey from the MyChart account by rawId, or every registered passkey when no id is given.',
    kind: 'account',
    group: 'Account security',
    lessFrequentlyUsed: true,
    params: [{ name: 'raw_id', type: 'string', description: 'rawId from list_passkeys. Omit to delete every passkey on the account.' }],
    run: async (request, args) => {
      const rawId = optStr(args, 'raw_id');
      const passkeys = (await listPasskeys(request)) ?? [];
      const targets = (rawId ? passkeys.filter((p) => passkeyRawId(p) === rawId) : passkeys)
        .map(passkeyRawId)
        .filter((id): id is string => !!id);
      if (targets.length === 0) {
        throw new Error(rawId ? `No passkey with rawId ${rawId}.` : 'No passkeys are registered on this account.');
      }
      const deleted: string[] = [];
      const failed: string[] = [];
      for (const id of targets) {
        if (await deletePasskey(request, id)) deleted.push(id);
        else failed.push(id);
      }
      return { deleted, failed };
    },
  },
  {
    id: 'setup_totp',
    title: 'Set up an authenticator app',
    description: 'Turn on authenticator-app (TOTP) two-factor authentication and store the secret locally so future logins can generate their own codes.',
    kind: 'account',
    group: 'Account security',
    lessFrequentlyUsed: true,
    params: [],
    run: async (request, _args, ctx) => {
      if (!ctx?.password) throw new Error('The account password is required to set up TOTP.');
      const result = await setupTotp(request, ctx.password);
      if (!result.secret) {
        const message = result.error || 'MyChart did not return a TOTP secret.';
        // `code` is set on every failure; the plain Error is for the day one is missed.
        throw result.code ? new CodedError(result.code, message) : new Error(message);
      }
      await ctx.saveTotpSecret?.(result.secret);
      return { enabled: true, saved: !!ctx.saveTotpSecret };
    },
  },
  {
    id: 'disable_totp',
    title: 'Turn off the authenticator app',
    description: 'Turn off authenticator-app (TOTP) two-factor authentication on this MyChart account.',
    kind: 'account',
    group: 'Account security',
    lessFrequentlyUsed: true,
    params: [],
    run: async (request, _args, ctx) => {
      if (!ctx?.password) throw new Error('The account password is required to disable TOTP.');
      if (!ctx.totpSecret) throw new Error('No saved TOTP secret for this account — MyChart requires a current code to turn TOTP off.');
      const ok = await disableTotp(request, ctx.password, ctx.totpSecret);
      if (!ok) throw new Error('MyChart rejected the request to disable TOTP.');
      return { enabled: false };
    },
  },
];
