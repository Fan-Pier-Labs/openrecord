// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import crypto from 'crypto';

/**
 * The challenges `GetPasskeyGetParams` has handed out and `DoLogin` has not
 * spent yet, keyed by the challenge itself.
 *
 * Keyed by value rather than by session because passkey login happens before
 * there is a session to key on: nothing in the real flow sets a cookie between
 * the login page and `DoLogin`, and inventing one so this server had somewhere
 * to hang the challenge would be a contract the real instance doesn't have.
 * The effect is the same as a per-attempt binding — a challenge is accepted
 * once and then gone, so an assertion can't be replayed and an assertion over
 * a challenge this process never minted can't be accepted at all.
 *
 * The window matches the `Timeout` and `ExpirationInstantIso` the params
 * advertise, so a client that honours what it was told never trips it.
 */
const outstanding = new Map<string, number>();

const CHALLENGE_TTL_MS = 60_000;

/** Standard base64 or base64url, padded or not, as one comparable form. */
function normalize(challenge: string): string {
  return challenge.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function dropExpired(now: number) {
  for (const [challenge, issuedAt] of outstanding) {
    if (now - issuedAt > CHALLENGE_TTL_MS) outstanding.delete(challenge);
  }
}

/** Mint a login challenge and remember it. Returned as standard base64, which is what MyChart sends. */
export function issueLoginChallenge(): string {
  const now = Date.now();
  dropExpired(now);
  const challenge = crypto.randomBytes(32).toString('base64');
  outstanding.set(normalize(challenge), now);
  return challenge;
}

/**
 * Spend a challenge. True only if this server issued it, it hasn't expired,
 * and no earlier assertion has already used it.
 */
export function consumeLoginChallenge(challenge: string): boolean {
  const now = Date.now();
  dropExpired(now);
  const key = normalize(challenge);
  if (!outstanding.has(key)) return false;
  outstanding.delete(key);
  return true;
}

/** Forget every outstanding challenge. Part of the `/reset` wipe. */
export function resetPasskeyChallenges(): void {
  outstanding.clear();
}
