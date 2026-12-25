// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { educationMaterialsProcessor, type EducationMaterialsStandard } from './educationMaterials.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { EducationMaterialsStandard, EducationMaterialStandard } from './educationMaterials.processor';
export { educationMaterialsProcessor } from './educationMaterials.processor';

/** `GET /app/education` for the token, then `POST /api/education/GetPatEducationTitles`. */
export async function fetchEducationMaterialsRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/app/education');
  await collector.postJson('/api/education/GetPatEducationTitles', token, {});
  return collector.toRaw();
}

/** What `fetchEducationMaterialsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processEducationMaterials = processorFor(educationMaterialsProcessor, 'fetchEducationMaterialsRaw');

/** `fetchEducationMaterialsRaw`, then `processEducationMaterials` in `mode` (default `json`). */
export async function getEducationMaterials<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<EducationMaterialsStandard, M>> {
  return processEducationMaterials(await fetchEducationMaterialsRaw(mychartRequest), mode);
}
