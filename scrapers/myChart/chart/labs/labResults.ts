// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { SessionExpiredError } from '../../core/makeAuthenticatedRequest';
import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { followSamlChain, getImageViewerSamlUrl } from '../../eunity/imagingViewer';
import { list, rec, text } from '../../processors/read';
import type { TestResultDetails, TestResultList } from './mychart.types';
import { logger } from '../../../../shared/logger';
import { labResultsProcessor, type LabResultsStandard } from './labResults.processor';
import { fdiContextForOrder, imagingResultsProcessor, isImagingOrder, type ImagingResultsStandard } from './imagingResults.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type {
  LabResultsStandard,
  UnloadedOrderStandard,
  UnloadedReportStandard,
  LabOrderStandard,
  LabOrderConcise,
  LabResultStandard,
  LabComponentStandard,
  ReferenceRangeStandard,
  SignedTextStandard,
  StudyResultStandard,
  ResultingLabStandard,
  OrderMetadataStandard,
  ProviderCommentStandard,
  ImageStudyStandard,
  ScanStandard,
  HistoricalPointStandard,
  HistoricalComponentStandard,
} from './labResults.processor';
export { labResultsProcessor, recentTrendPoints, CONCISE_TREND_POINTS } from './labResults.processor';
export type { ImagingResultsStandard, ImagingOrderStandard, ImagingOrderConcise } from './imagingResults.processor';
export {
  imagingResultsProcessor,
  isImagingByName,
  imageIdFor,
} from './imagingResults.processor';

const TEST_RESULTS_PAGE = '/app/test-results';

/**
 * The group types `GetList` is asked for. Every captured instance accepts 0
 * and 1 — each answering the SAME combined list of labs, imaging and
 * procedures, which is why orders are de-duplicated by key — and rejects 2
 * and 3 with a 500. The accepted pair is the payload; the rest are
 * speculative probes kept for an instance that might differ.
 */
const ACCEPTED_GROUP_TYPES = [0, 1];
const SPECULATIVE_GROUP_TYPES = [2, 3];

/**
 * One `/api/test-results/GetList` page, or the failure when this instance
 * did not answer for that group type. A failure is recorded with its status
 * (a thrown transport error is not) and handed back, so the caller can tell a
 * rejected speculative probe — expected — from the accepted pair both
 * failing, which is the payload failing. A `SessionExpiredError` still
 * propagates: reporting a dead session as "unsupported group type" turns it
 * into an empty chart.
 */
async function fetchResultGroupList(
  collector: RawCollector,
  groupType: number,
  token: string,
): Promise<{ page: unknown } | { failure: Error }> {
  try {
    const { body, failure } = await collector.send(
      {
        path: '/api/test-results/GetList',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', __RequestVerificationToken: token },
        body: JSON.stringify({ groupType, searchString: '', maxResults: 1000, isCurAdmFilterEnabled: false }),
      },
      { tolerateFailure: true },
    );
    return failure ? { failure } : { page: body };
  } catch (err) {
    if (err instanceof SessionExpiredError) throw err;
    logger.debug(`test-results GetList failed for groupType ${groupType}:`, (err as Error).message);
    return { failure: err as Error };
  }
}

/** The trend body is best-effort: a failure is recorded (when there was a response) and otherwise tolerated. */
async function fetchHistoricalResults(collector: RawCollector, orderKey: string, token: string): Promise<void> {
  try {
    await collector.postJson(
      '/api/past-results/GetMultipleHistoricalResultComponents',
      token,
      {
        orderID: orderKey,
        selectedComponentIDs: [],
        isInitialLoad: true,
        startTime: '',
        endTime: '',
        organizationID: '',
        isCustomFilterEnabled: false,
        PageNonce: '',
      },
      { tolerateFailure: true },
    );
  } catch (err) {
    if (err instanceof SessionExpiredError) throw err;
    logger.debug(`historical results failed for ${orderKey}:`, (err as Error).message);
  }
}

/**
 * Every request behind `get_lab_results`, recorded on `collector`: the page
 * token, `GetList` for group types 0-3, then per unique order key
 * `GetDetails`, `LoadReportContent` for each result that names a report, and
 * `GetMultipleHistoricalResultComponents`. The join is the processor's.
 */
async function collectLabResults(collector: RawCollector): Promise<void> {
  const token = await collector.pageToken(TEST_RESULTS_PAGE);
  const seenKeys = new Set<string>();
  // The accepted group types answer the same list, so one of them answering
  // is the whole list and the other failing costs nothing. Both failing is
  // the payload failing: the instance has not said "no results", and the
  // first failure is the one to report. A rejected speculative probe is
  // expected and never an error.
  const acceptedFailures: Error[] = [];
  // One order's details failing must not cost the others theirs: each is
  // tolerated and the processor names it. Every order failing is the payload
  // failing — there is nothing loaded to return.
  const detailFailures: Error[] = [];

  for (const groupType of [...ACCEPTED_GROUP_TYPES, ...SPECULATIVE_GROUP_TYPES]) {
    const outcome = await fetchResultGroupList(collector, groupType, token);
    if ('failure' in outcome) {
      if (ACCEPTED_GROUP_TYPES.includes(groupType)) acceptedFailures.push(outcome.failure);
      continue;
    }
    const page = outcome.page;

    // These are results the instance says exist, so a failure must never
    // read as a short list that looks complete — "you have 39 results" when
    // you have 60. It is recorded, and the processor lists the order in
    // `unloadedOrders` and says so in `notice`.
    for (const group of list(rec<TestResultList>(page).newResultGroups)) {
      const key = text(rec(group).key);
      if (!key || seenKeys.has(key)) continue;
      seenKeys.add(key);

      const answer = await tolerated(collector, '/api/test-results/GetDetails', token, { orderKey: key, organizationID: '', PageNonce: '' });
      if ('failure' in answer) {
        detailFailures.push(answer.failure);
        continue;
      }
      const details = rec<TestResultDetails>(answer.body);
      logger.debug('got detail back:', details.orderName);

      for (const result of list(details.results)) {
        const reportDetails = rec(rec(result).reportDetails);
        const reportID = text(reportDetails.reportID);
        if (!reportID) continue;
        const vars = rec(reportDetails.reportVars);
        await tolerated(collector, '/api/report-content/LoadReportContent', token, {
          reportID,
          assumedVariables: { ordId: vars.ordId ?? '', ordDat: vars.ordDat ?? '' },
          isFullReportPage: false,
          uniqueClass: 'EID-4',
          nonce: '',
        });
      }

      await fetchHistoricalResults(collector, key, token);
    }
  }

  if (acceptedFailures.length === ACCEPTED_GROUP_TYPES.length) throw acceptedFailures[0]!;
  if (seenKeys.size > 0 && detailFailures.length === seenKeys.size) throw detailFailures[0]!;
}

/** A per-order POST whose failure is recorded and handed back rather than thrown; a dead session still throws. */
async function tolerated(
  collector: RawCollector,
  path: string,
  token: string,
  body: Record<string, unknown>,
): Promise<{ body: unknown } | { failure: Error }> {
  try {
    const { body: answer, failure } = await collector.send(
      {
        path,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', __RequestVerificationToken: token },
        body: JSON.stringify(body),
      },
      { tolerateFailure: true },
    );
    if (failure) logger.debug(`${path} failed:`, failure.message);
    return failure ? { failure } : { body: answer };
  } catch (err) {
    if (err instanceof SessionExpiredError) throw err;
    logger.debug(`${path} failed:`, (err as Error).message);
    return { failure: err as Error };
  }
}

export async function fetchLabResultsRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  await collectLabResults(collector);
  return collector.toRaw();
}

/** What `fetchLabResultsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processLabResults = processorFor(labResultsProcessor, 'fetchLabResultsRaw');

/** `fetchLabResultsRaw`, then `processLabResults` in `mode` (default `json`). */
export async function listLabResults<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<LabResultsStandard, M>> {
  return processLabResults(await fetchLabResultsRaw(mychartRequest), mode);
}

/**
 * The lab requests plus, for every imaging order with a viewer context, the
 * `FdiData` exchange that mints the (single-use, short-lived) SAML URL. With
 * `followSaml`, the chain is walked to the eUnity viewer and the final hop is
 * recorded too, since it goes through its own cookie jar rather than the
 * session's request path.
 */
export async function fetchImagingResultsRaw(
  mychartRequest: MyChartRequest,
  options?: { followSaml?: boolean },
): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  await collectLabResults(collector);

  const labs = labResultsProcessor.standard(collector.toRaw());
  for (const order of labs.orders) {
    if (!isImagingOrder(order)) continue;
    const fdi = fdiContextForOrder(collector.toRaw(), order);
    if (!fdi) continue;
    try {
      const session = await getImageViewerSamlUrl(mychartRequest, fdi, collector);
      if (session && options?.followSaml) {
        const viewer = await followSamlChain(mychartRequest, session.samlUrl);
        // Only an eUnity handoff has a page to record. An organization on
        // another viewer vendor still gets its SAML URL recorded above, which
        // is what the viewer-link fallback needs.
        if (viewer?.kind === 'eunity') {
          collector.requests.push({ path: viewer.viewerUrl, method: 'GET', status: 200, contentType: 'text/html', body: viewer.viewerBody });
        }
      }
    } catch (err) {
      if (err instanceof SessionExpiredError) throw err;
      logger.debug('Error getting viewer URL:', (err as Error).message);
    }
  }

  return collector.toRaw();
}

/** What `fetchImagingResultsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processImagingResults = processorFor(imagingResultsProcessor, 'fetchImagingResultsRaw');

/** `fetchImagingResultsRaw`, then `processImagingResults` in `mode` (default `json`). */
export async function getImagingResults<M extends OutputMode = 'json'>(
  mychartRequest: MyChartRequest,
  options: { followSaml?: boolean } & ModeOption<M> = {},
): Promise<ModeOutput<ImagingResultsStandard, M>> {
  return processImagingResults(await fetchImagingResultsRaw(mychartRequest, options), options.mode);
}
