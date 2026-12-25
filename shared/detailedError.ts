// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartErrorCode } from './errorCodes';

/**
 * An error whose full explanation names chart data: a family member, a
 * document, a provider, what MyChart's page said. `message` says what went
 * wrong without any of it, and is all that error reporting (Sentry, analytics)
 * reads. `detailedMessage` is the full explanation, shown to Claude and the user.
 *
 * `code` is the stable, documented cause (`shared/errorCodes.ts`), for a
 * consumer that must branch on it or log it. It is absent only where nothing
 * classified the failure yet.
 */
export class DetailedError extends Error {
  readonly detailedMessage: string;
  readonly code?: MyChartErrorCode;

  constructor(message: string, detailed: string, code?: MyChartErrorCode) {
    super(message);
    this.detailedMessage = detailed;
    if (code) this.code = code;
  }
}

/**
 * A failure with a stable code whose whole explanation is already safe to log:
 * the detail is the message. For causes that name nothing from a chart — a
 * host this library does not scrape, a sign-in that ended on a page it does
 * not recognise. `name` is left as `Error`; the code is the signal.
 */
export class CodedError extends DetailedError {
  // Narrower than the base's optional `code`, and assigned here rather than
  // only declared. A bare `readonly code: MyChartErrorCode` would define the
  // field as `undefined` after `super` had set it (`useDefineForClassFields`
  // is on at our ES2022 target), which tsc rejects as TS2612 — and the
  // `declare` modifier that silences that is unbundlable: Babel needs
  // `allowDeclareFields` for it, so Metro could not bundle this file at all.
  override readonly code: MyChartErrorCode;

  constructor(code: MyChartErrorCode, message: string) {
    super(message, message, code);
    this.code = code;
  }
}

/** What to show Claude or the user for anything thrown: the detailed message when there is one. */
export function detailedMessage(err: unknown): string {
  if (!(err instanceof Error)) return String(err);
  const detailed = (err as Partial<DetailedError>).detailedMessage;
  return typeof detailed === 'string' ? detailed : err.message;
}
