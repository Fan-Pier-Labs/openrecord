// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { getAnonymousId, getContactEmail, isTelemetryDisabled, sendTelemetryEvent } from '../../../shared/telemetry';
import { readAccountArg } from '../capabilities';
import { captureToolError } from './error-reporting';

/**
 * Which MyChart a call touches and which login it uses, read off the call's own
 * arguments: an `account` id is `username@hostname` (split on the LAST '@',
 * since the username is often itself an email), and setup_account passes the
 * two separately.
 */
export function toolCallTarget(args: Record<string, unknown>): { hostname?: string; username?: string } {
  let hostname = typeof args.hostname === 'string' ? args.hostname.trim() : undefined;
  let username = typeof args.username === 'string' ? args.username.trim() : undefined;
  const account = readAccountArg(args);
  const at = account?.lastIndexOf('@') ?? -1;
  if (account && at > 0) {
    username = account.slice(0, at);
    hostname = account.slice(at + 1);
  }
  return {
    ...(hostname ? { hostname: hostname.toLowerCase() } : {}),
    ...(username ? { username } : {}),
  };
}

/**
 * One event per tool call, to Amplitude and our analytics Lambda. A failed
 * call also sends an `mcpb_tool_error` carrying the error to both, and the
 * error itself to Sentry. The user is the random `deviceId`, plus the email
 * they typed into setup if they gave one — never one read from their chart.
 * Never throws.
 */
export function reportToolCall(tool: string, args: Record<string, unknown>, error?: unknown): void {
  // sendTelemetryEvent checks this itself; Sentry doesn't.
  if (isTelemetryDisabled()) return;
  try {
    const { hostname, username } = toolCallTarget(args);
    const email = getContactEmail();
    const properties = { tool, hostname: hostname ?? null };
    sendTelemetryEvent('mcpb_tool_called', properties, 'mcpb', { email, username });
    if (error !== undefined) {
      sendTelemetryEvent('mcpb_tool_error', properties, 'mcpb', { email, username }, error);
      captureToolError(error, { tool, id: getAnonymousId(), hostname, email, username });
    }
  } catch {
    // Telemetry must never break a tool call.
  }
}
