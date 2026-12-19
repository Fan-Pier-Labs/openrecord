// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { medicalHistoryProcessor, type MedicalHistoryStandard } from './medicalHistory.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type {
  MedicalHistoryStandard,
  DiagnosisStandard,
  SurgeryStandard,
  FamilyMemberStandard,
} from './medicalHistory.processor';
export { medicalHistoryProcessor } from './medicalHistory.processor';

/** `GET /app/histories` for the token, then `POST /api/histories/LoadHistoriesViewModel`. */
export async function fetchMedicalHistoryRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/app/histories');
  await collector.postJson('/api/histories/LoadHistoriesViewModel', token, {});
  return collector.toRaw();
}

/** What `fetchMedicalHistoryRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processMedicalHistory = processorFor(medicalHistoryProcessor, 'fetchMedicalHistoryRaw');

/** `fetchMedicalHistoryRaw`, then `processMedicalHistory` in `mode` (default `json`). */
export async function getMedicalHistory<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<MedicalHistoryStandard, M>> {
  return processMedicalHistory(await fetchMedicalHistoryRaw(mychartRequest), mode);
}
