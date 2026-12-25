// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { allergiesProcessor, type AllergiesStandard } from './allergies.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { AllergiesStandard } from './allergies.processor';
export { allergiesProcessor } from './allergies.processor';

/** `GET /Clinical/Allergies` for the token, then `POST /api/allergies/LoadAllergies`. */
export async function fetchAllergiesRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/Clinical/Allergies');
  await collector.postJson('/api/allergies/LoadAllergies', token, {});
  return collector.toRaw();
}

/** What `fetchAllergiesRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processAllergies = processorFor(allergiesProcessor, 'fetchAllergiesRaw');

/** `fetchAllergiesRaw`, then `processAllergies` in `mode` (default `json`). */
export async function getAllergies<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<AllergiesStandard, M>> {
  return processAllergies(await fetchAllergiesRaw(mychartRequest), mode);
}
