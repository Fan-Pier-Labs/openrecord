// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { healthSummaryProcessor, type HealthSummaryStandard } from './healthSummary.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { HealthSummaryStandard, MeasurementStandard, VisitPointerStandard } from './healthSummary.processor';
export { healthSummaryProcessor } from './healthSummary.processor';

/**
 * `GET /app/health-summary` for the token, then
 * `POST /api/health-summary/FetchHealthSummary` and `POST /api/health-summary/FetchH2GHeader`.
 */
export async function fetchHealthSummaryRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/app/health-summary');
  await Promise.all([
    collector.postJson('/api/health-summary/FetchHealthSummary', token, {}),
    collector.postJson('/api/health-summary/FetchH2GHeader', token, {}),
  ]);
  return collector.toRaw();
}

/** What `fetchHealthSummaryRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processHealthSummary = processorFor(healthSummaryProcessor, 'fetchHealthSummaryRaw');

/** `fetchHealthSummaryRaw`, then `processHealthSummary` in `mode` (default `json`). */
export async function getHealthSummary<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<HealthSummaryStandard, M>> {
  return processHealthSummary(await fetchHealthSummaryRaw(mychartRequest), mode);
}
