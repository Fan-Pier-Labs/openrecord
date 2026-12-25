// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { medicationsProcessor, type MedicationsStandard } from './medications.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type {
  MedicationsStandard,
  PrescriptionStandard,
  PrescriptionListStandard,
  RefillDetailsStandard,
  OwningPharmacyStandard,
  LastDispenseStandard,
  CostDetailsStandard,
} from './medications.processor';
export { medicationsProcessor } from './medications.processor';

/** `GET /Clinical/Medications` for the token, then `POST /api/medications/LoadMedicationsPage`. */
export async function fetchMedicationsRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/Clinical/Medications');
  await collector.postJson('/api/medications/LoadMedicationsPage', token, {});
  return collector.toRaw();
}

/** What `fetchMedicationsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processMedications = processorFor(medicationsProcessor, 'fetchMedicationsRaw');

/** `fetchMedicationsRaw`, then `processMedications` in `mode` (default `json`). */
export async function getMedications<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<MedicationsStandard, M>> {
  return processMedications(await fetchMedicationsRaw(mychartRequest), mode);
}
