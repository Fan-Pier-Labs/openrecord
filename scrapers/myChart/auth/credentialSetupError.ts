// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { CodedError } from '../../../shared/detailedError';
import type { MyChartErrorCode } from '../../../shared/errorCodes';

/**
 * Why passkey registration or authenticator-app enrollment could not finish.
 *
 * Both flows used to answer a caller with a bare null, and the caller had to
 * invent a cause for it — `register_passkey` told the patient their instance
 * disables portal passkey registration, which on the one instance where that
 * message was seen (twice) was untrue: the CSRF step at the top of the flow
 * had failed, and registration worked on the next attempt. The code is the
 * cause now, so no caller has to guess.
 *
 * Nothing here names chart data: the message carries a status and an endpoint
 * at most, never a response body. These endpoints answer with WebAuthn
 * challenges and the TOTP secret itself.
 */
export class CredentialSetupError extends CodedError {
  /** Which endpoint answered, for `MYCHART_HTTP_ERROR`. */
  readonly path?: string;
  readonly status?: number;

  constructor(code: MyChartErrorCode, message: string, answered?: { path: string; status: number }) {
    super(code, message);
    this.name = 'CredentialSetupError';
    if (answered) {
      this.path = answered.path;
      this.status = answered.status;
    }
  }
}
