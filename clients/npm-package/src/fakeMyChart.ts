// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Put a fake MyChart started with `mychart-cli fake-mychart` back to its seed
 * state: sessions, sent messages and 2FA codes, TOTP opt-in, registered
 * passkeys, the active family member and every test knob. That state is global
 * to the server, so call it wherever one test must not see another's.
 *
 * @param host What the server printed at startup, e.g. `127.0.0.1:4000`.
 */
export async function resetFakeMyChart(host: string): Promise<void> {
  const res = await fetch(`http://${host}/reset`, { method: 'POST' });
  if (!res.ok) {
    throw new Error(`Failed to reset the fake MyChart on ${host}: ${res.status} ${await res.text()}`);
  }
}
