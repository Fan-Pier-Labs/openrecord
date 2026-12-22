// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Read side of composing a message: who can be written to and about what.
 * `sendMessage.ts` keeps its own `getMessageRecipients` / `getMessageTopics`
 * for the send flow; these are the capability-facing fetches that record the
 * exchange.
 */
import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { MissingVerificationTokenError } from '../../core/util';
import { getVerificationToken } from './communicationCenterToken';
import {
  messageRecipientsProcessor,
  messageTopicsProcessor,
  type MessageRecipientsStandard,
  type MessageTopicsStandard,
} from './recipients.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type {
  MessageRecipientStandard,
  MessageRecipientsStandard,
  MessageTopicStandard,
  MessageTopicsStandard,
} from './recipients.processor';
export { messageRecipientsProcessor, messageTopicsProcessor, recipientList } from './recipients.processor';

const COMMUNICATION_CENTER = '/app/communication-center';

async function requireMessagingToken(mychartRequest: MyChartRequest): Promise<string> {
  const token = await getVerificationToken(mychartRequest);
  if (!token) throw new MissingVerificationTokenError(COMMUNICATION_CENTER);
  return token;
}

async function postMedicalAdvice(collector: RawCollector, action: string, token: string, organizationId: string): Promise<void> {
  await collector.send({
    path: `/api/medicaladvicerequests/${action}`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      __RequestVerificationToken: token,
    },
    body: JSON.stringify({ organizationId }),
  });
}

/** `POST /api/medicaladvicerequests/GetMedicalAdviceRequestRecipients`, with the communication-center token. */
export async function fetchMessageRecipientsRaw(mychartRequest: MyChartRequest, organizationId = ''): Promise<RawResponse> {
  const token = await requireMessagingToken(mychartRequest);
  const collector = new RawCollector(mychartRequest);
  await postMedicalAdvice(collector, 'GetMedicalAdviceRequestRecipients', token, organizationId);
  return collector.toRaw();
}

/** `POST /api/medicaladvicerequests/GetSubtopics`, with the communication-center token. */
export async function fetchMessageTopicsRaw(mychartRequest: MyChartRequest, organizationId = ''): Promise<RawResponse> {
  const token = await requireMessagingToken(mychartRequest);
  const collector = new RawCollector(mychartRequest);
  await postMedicalAdvice(collector, 'GetSubtopics', token, organizationId);
  return collector.toRaw();
}

/** What `fetchMessageRecipientsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processMessageRecipients = processorFor(messageRecipientsProcessor, 'fetchMessageRecipientsRaw');

/** `fetchMessageRecipientsRaw`, then `processMessageRecipients` in `mode` (default `json`). */
export async function listMessageRecipients<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, organizationId = '', { mode }: ModeOption<M> = {}): Promise<ModeOutput<MessageRecipientsStandard, M>> {
  return processMessageRecipients(await fetchMessageRecipientsRaw(mychartRequest, organizationId), mode);
}

/** What `fetchMessageTopicsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processMessageTopics = processorFor(messageTopicsProcessor, 'fetchMessageTopicsRaw');

/** `fetchMessageTopicsRaw`, then `processMessageTopics` in `mode` (default `json`). */
export async function listMessageTopics<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, organizationId = '', { mode }: ModeOption<M> = {}): Promise<ModeOutput<MessageTopicsStandard, M>> {
  return processMessageTopics(await fetchMessageTopicsRaw(mychartRequest, organizationId), mode);
}
