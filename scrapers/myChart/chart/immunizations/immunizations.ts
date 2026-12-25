// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { immunizationsProcessor, type ImmunizationsStandard } from './immunizations.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { ImmunizationsStandard, ImmunizationStandard } from './immunizations.processor';
export { immunizationsProcessor } from './immunizations.processor';

/** `GET /Clinical/Immunizations` for the token, then `POST /api/immunizations/LoadImmunizations`. */
export async function fetchImmunizationsRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/Clinical/Immunizations');
  await collector.postJson('/api/immunizations/LoadImmunizations', token, {});
  return collector.toRaw();
}

/** What `fetchImmunizationsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processImmunizations = processorFor(immunizationsProcessor, 'fetchImmunizationsRaw');

/** `fetchImmunizationsRaw`, then `processImmunizations` in `mode` (default `json`). */
export async function getImmunizations<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<ImmunizationsStandard, M>> {
  return processImmunizations(await fetchImmunizationsRaw(mychartRequest), mode);
}
