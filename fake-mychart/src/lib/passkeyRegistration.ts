// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * How `CreatePasskey` answers a registration.
 *
 * Every instance seen so far answers with the new passkey or a success flag,
 * and that is the default. But the client has a path for a 200 that says
 * neither: it reads `LoadPasskeyInfo` back to see whether MyChart kept the
 * passkey. These shapes let a test reach that path:
 *
 *   - `confirms` (default): `{ success: true, data: <the new passkey> }`, and the
 *     passkey is stored.
 *   - `silent`: a bare `{}`, and the passkey is stored.
 *   - `silent-not-kept`: a bare `{}`, and nothing is stored.
 *
 * `POST /mode {"createPasskeyAnswer": "silent-not-kept"}`. Global to the
 * process and restored by `/reset`.
 */

export const CREATE_PASSKEY_ANSWERS = ['confirms', 'silent', 'silent-not-kept'] as const;
export type CreatePasskeyAnswer = (typeof CREATE_PASSKEY_ANSWERS)[number];

const DEFAULT_ANSWER: CreatePasskeyAnswer = 'confirms';

const registrationState: { answer: CreatePasskeyAnswer } = { answer: DEFAULT_ANSWER };

export function getCreatePasskeyAnswer(): CreatePasskeyAnswer {
  return registrationState.answer;
}

export function setCreatePasskeyAnswer(answer: CreatePasskeyAnswer): void {
  registrationState.answer = answer;
}

export function resetCreatePasskeyAnswer(): void {
  registrationState.answer = DEFAULT_ANSWER;
}
