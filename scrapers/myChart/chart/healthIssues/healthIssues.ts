// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { healthIssuesProcessor, type HealthIssuesStandard } from './healthIssues.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { HealthIssuesStandard, HealthIssueStandard } from './healthIssues.processor';
export { healthIssuesProcessor } from './healthIssues.processor';

/** `GET /Clinical/HealthIssues` for the token, then `POST /api/HealthIssues/LoadHealthIssuesData`. */
export async function fetchHealthIssuesRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/Clinical/HealthIssues');
  await collector.postJson('/api/HealthIssues/LoadHealthIssuesData', token, {});
  return collector.toRaw();
}

/** What `fetchHealthIssuesRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processHealthIssues = processorFor(healthIssuesProcessor, 'fetchHealthIssuesRaw');

/** `fetchHealthIssuesRaw`, then `processHealthIssues` in `mode` (default `json`). */
export async function getHealthIssues<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<HealthIssuesStandard, M>> {
  return processHealthIssues(await fetchHealthIssuesRaw(mychartRequest), mode);
}
