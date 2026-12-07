// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Walk through a 2FA login. Demonstrates the discriminated union of
 * `ConnectResult` and the `pending.complete()` step.
 */
import readline from 'node:readline/promises';
import { MyChartClient } from 'mychart-cli';

const result = await MyChartClient.connect({
  hostname: process.env.MYCHART_HOSTNAME!,
  user:     process.env.MYCHART_USER!,
  pass:     process.env.MYCHART_PASS!,
});

// Narrowed by what we can go on with, not by listing the failures: that way a
// new ConnectResult state lands here instead of in the `else` below.
if (result.state !== 'connected' && result.state !== 'need_2fa') {
  console.error('Login failed:', result);
  process.exit(1);
}

let client;
if (result.state === 'connected') {
  client = result.client;
} else {
  // result.state === 'need_2fa'
  console.log(
    `Code sent via ${result.delivery?.method ?? 'unknown'}` +
    (result.delivery?.contact ? ` to ${result.delivery.contact}` : ''),
  );
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const code = (await rl.question('Code: ')).trim();
  rl.close();
  client = await result.complete(code);
}

console.log(await client.getProfile());
client.close();
