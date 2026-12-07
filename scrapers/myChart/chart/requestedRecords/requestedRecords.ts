// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The Requested Records activity — where a record release the patient asked
 * for is collected.
 *
 * This is the other half of `chart/ehiExport/`. That folder lists the EHI
 * export templates an instance offers and submits a request against one;
 * Epic's own flow then navigates here, and this is the only surface that says
 * whether the package is ready and the only one that serves its bytes.
 *
 * Endpoints and the research behind them: [`README.md`](README.md).
 */

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { requestedRecordsProcessor, type RequestedRecordsStandard } from './requestedRecords.processor';

export type { ReleaseRecordStandard, RequestedRecordsStandard } from './standardized.types';
export { requestedRecordsProcessor, RELEASE_STATUS, statusDescription } from './requestedRecords.processor';

/** The activity page, for its antiforgery token. */
export const REQUESTED_RECORDS_PAGE = '/app/requested-records';

/** `GET /app/requested-records` for the token, then `POST /api/requested-records/GetReleaseRecords`. */
export async function fetchRequestedRecordsRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  await collectRequestedRecords(collector);
  return collector.toRaw();
}

/**
 * The same exchange on a caller's own collector, so the EHI request flow can
 * read this activity before and after submitting and still hand back one
 * envelope. Returns the `GetReleaseRecords` body.
 */
export async function collectRequestedRecords(collector: RawCollector): Promise<unknown> {
  const token = await collector.pageToken(REQUESTED_RECORDS_PAGE);
  return collector.postJson('/api/requested-records/GetReleaseRecords', token, {});
}

/** The standard object — what `mode: 'json'` returns. */
export async function getRequestedRecords(mychartRequest: MyChartRequest): Promise<RequestedRecordsStandard> {
  return requestedRecordsProcessor.standard(await fetchRequestedRecordsRaw(mychartRequest));
}
