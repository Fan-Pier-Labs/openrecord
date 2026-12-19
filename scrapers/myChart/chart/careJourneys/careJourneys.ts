// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { careJourneysProcessor, type CareJourneysStandard } from './careJourneys.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { CareJourneysStandard } from './careJourneys.processor';
export { careJourneysProcessor } from './careJourneys.processor';

/** `GET /app/care-journeys` for the token, then `POST /api/care-journeys/GetCareJourneys`. */
export async function fetchCareJourneysRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/app/care-journeys');
  await collector.postJson('/api/care-journeys/GetCareJourneys', token, {});
  return collector.toRaw();
}

/** What `fetchCareJourneysRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processCareJourneys = processorFor(careJourneysProcessor, 'fetchCareJourneysRaw');

/** `fetchCareJourneysRaw`, then `processCareJourneys` in `mode` (default `json`). */
export async function getCareJourneys<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<CareJourneysStandard, M>> {
  return processCareJourneys(await fetchCareJourneysRaw(mychartRequest), mode);
}
