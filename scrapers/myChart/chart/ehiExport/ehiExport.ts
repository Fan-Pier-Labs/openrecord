// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { MyChartResponseError, RawCollector, type RawResponse } from '../../core/rawResponse';
import { CodedError } from '../../../../shared/detailedError';
import { ehiExportProcessor, type EhiExportStandard } from './ehiExport.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { EhiExportStandard, EhiTemplateStandard } from './ehiExport.processor';
export { ehiExportProcessor } from './ehiExport.processor';

/** `GET /app/release-of-information` for the token, then `POST /api/release-of-information/GetEHIETemplates`. */
export async function fetchEhiExportRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/app/release-of-information');
  await postEhiTemplates(collector, token);
  return collector.toRaw();
}

/**
 * `POST GetEHIETemplates`, with a 403 reported as the permanent answer it is.
 * Instances that serve the activity's page but withhold EHI export from the
 * account answer this POST 403 (3 live instances), and the generic failure
 * would tell the caller to retry.
 */
export async function postEhiTemplates(collector: RawCollector, token: string): Promise<unknown> {
  try {
    return await collector.postJson('/api/release-of-information/GetEHIETemplates', token, {});
  } catch (err) {
    if (err instanceof MyChartResponseError && err.status === 403) {
      throw new CodedError(
        'MYCHART_EHI_EXPORT_UNAVAILABLE',
        'MyChart refused GetEHIETemplates with HTTP 403: this organization does not offer EHI export to this ' +
          'account. Retrying will not change that.',
      );
    }
    throw err;
  }
}

/** What `fetchEhiExportRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processEhiExport = processorFor(ehiExportProcessor, 'fetchEhiExportRaw');

/** `fetchEhiExportRaw`, then `processEhiExport` in `mode` (default `json`). */
export async function getEhiExportTemplates<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<EhiExportStandard, M>> {
  return processEhiExport(await fetchEhiExportRaw(mychartRequest), mode);
}
