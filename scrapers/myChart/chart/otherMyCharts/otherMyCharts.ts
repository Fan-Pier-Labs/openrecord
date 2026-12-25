// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { linkedAccountsProcessor, type LinkedAccountsStandard } from './otherMyCharts.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type {
  LinkedAccountsStandard,
  LinkedOrganizationStandard,
  LastEncounterDetailStandard,
} from './otherMyCharts.processor';
export { linkedAccountsProcessor } from './otherMyCharts.processor';

/**
 * `GET /Community/Manage` for the token, then the legacy form-encoded
 * `POST /Community/Shared/LoadCommunityLinks` with the lower-case
 * `__requestverificationtoken` header the page's own JS sends. The
 * cache-buster keeps a repeat call from being served a stale org list.
 */
export async function fetchLinkedAccountsRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/Community/Manage');
  await collector.send({
    path: `/Community/Shared/LoadCommunityLinks?noCache=${Math.random()}`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      __requestverificationtoken: token,
    },
    body: 'controllerType=2&showDXROrgInMO=false',
  });
  return collector.toRaw();
}

/** What `fetchLinkedAccountsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processLinkedAccounts = processorFor(linkedAccountsProcessor, 'fetchLinkedAccountsRaw');

/** `fetchLinkedAccountsRaw`, then `processLinkedAccounts` in `mode` (default `json`). */
export async function getLinkedMyChartAccounts<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<LinkedAccountsStandard, M>> {
  return processLinkedAccounts(await fetchLinkedAccountsRaw(mychartRequest), mode);
}
