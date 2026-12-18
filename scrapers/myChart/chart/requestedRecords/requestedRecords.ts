// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Every record release MyChart is preparing or holding for the patient — the
 * "Requested Records" activity, and the status half of the EHI export flow.
 *
 * An EHI export takes hours to days to build, so this is the poll a caller
 * drives: `request_ehi_export` submits, this says what state the package is
 * in, and `download_requested_record` fetches it once `status` is `2`
 * (`Available`).
 *
 * The same activity lists the other two kinds of release — a `VDT` "download
 * my record" package and a plain ROI release sent to a third party — so a
 * caller after the export has to read `type`.
 *
 * Endpoints and the evidence behind them: this folder's README.
 */

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { requestedRecordsProcessor, type RequestedRecordsStandard } from './requestedRecords.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { ReleaseStandard, RequestedRecordsStandard } from './requestedRecords.processor';
export { requestedRecordsProcessor, RELEASE_STATUS, isAvailable } from './requestedRecords.processor';

/** The activity page, which is also where the download link is rooted. */
export const REQUESTED_RECORDS_PAGE = '/app/requested-records';

/** `GET /app/requested-records` for the token, then `POST /api/requested-records/GetReleaseRecords`. */
export async function fetchRequestedRecordsRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken(REQUESTED_RECORDS_PAGE);
  await collector.postJson('/api/requested-records/GetReleaseRecords', token, {});
  return collector.toRaw();
}

/** What `fetchRequestedRecordsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processRequestedRecords = processorFor(requestedRecordsProcessor, 'fetchRequestedRecordsRaw');

/** `fetchRequestedRecordsRaw`, then `processRequestedRecords` in `mode` (default `json`). */
export async function getRequestedRecords<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<RequestedRecordsStandard, M>> {
  return processRequestedRecords(await fetchRequestedRecordsRaw(mychartRequest), mode);
}
