// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import {
  COVERAGE_BUCKETS,
  GET_COVERAGES_PATH,
  GET_STANDALONE_COVERAGES_PATH,
  insuranceProcessor,
  type InsuranceStandard,
} from './insurance.processor';
import { rec } from '../../processors/read';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { InsuranceStandard, InsuranceCoverageStandard, CoverageBucket } from './insurance.processor';
export { insuranceProcessor, COVERAGE_BUCKETS, GET_COVERAGES_PATH, GET_STANDALONE_COVERAGES_PATH } from './insurance.processor';

/**
 * The patient's insurance coverages.
 *
 * `GET /Insurance` is a shell page — the coverage list is an empty
 * `<div id="coverages-list">` that `$$WP.Insurance.CoveragesController` fills
 * over AJAX, so scraping the page's markup returns nothing on every real
 * instance. The page is still fetched, because it carries the antiforgery
 * token the POST requires, and it is recorded as `purpose: 'token'` so `raw`
 * mode unwraps to the coverage payload rather than to a page of markup.
 *
 * The four form fields are the controller's own (`_loadCoverages`):
 * `isStandAlone` is true on the standalone Insurance activity, and the three
 * `encounter*` fields carry the pre-visit verification context when the same
 * component runs inside eCheck-In. All three are empty here, exactly as the
 * standalone page sends them.
 */
export async function fetchInsuranceRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/Insurance');

  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
    'X-Requested-With': 'XMLHttpRequest',
    __RequestVerificationToken: token,
  };
  const coverages = await collector.send({
    path: GET_COVERAGES_PATH,
    method: 'POST',
    headers,
    body: new URLSearchParams({
      isStandAlone: 'true',
      encounterCsn: '',
      encounterDepartmentId: '',
      encounterDTE: '',
    }).toString(),
  });

  // Two live instances answer GetCoverages with all five lists `null` while
  // their Insurance page loads the coverage from GetStandaloneCoverages, which
  // takes the same form minus `isStandAlone`.
  const body = coverages.body;
  if (body !== '' && !COVERAGE_BUCKETS.some((bucket) => Array.isArray(rec(body)[bucket]))) {
    await collector.send({
      path: GET_STANDALONE_COVERAGES_PATH,
      method: 'POST',
      headers,
      body: new URLSearchParams({ encounterCsn: '', encounterDepartmentId: '', encounterDTE: '' }).toString(),
    });
  }

  return collector.toRaw();
}

/** What `fetchInsuranceRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processInsurance = processorFor(insuranceProcessor, 'fetchInsuranceRaw');

/**
 * The standard object — what `mode: 'json'` returns. Throws rather than
 * reporting "no insurance on file" when the endpoint did not answer with a
 * recognizable envelope.
 */
export async function getInsurance<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<InsuranceStandard, M>> {
  return processInsurance(await fetchInsuranceRaw(mychartRequest), mode);
}
