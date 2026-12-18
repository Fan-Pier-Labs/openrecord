// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { logger } from '../../../../shared/logger';
import { bool, list, rec, text } from '../../processors/read';
import { requireJsonBody } from '../notes/notes';
import type { VisitsLoadPast } from './mychart.types';
import {
  pastVisitsProcessor,
  upcomingVisitsProcessor,
  type PastVisitsStandard,
  type UpcomingVisitsStandard,
} from './visits.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type {
  VisitStandard,
  VisitConcise,
  VisitStatus,
  VisitBucket,
  UpcomingVisitStandard,
  UpcomingVisitsStandard,
  PastVisitsStandard,
  VisitDiagnosisStandard,
  VisitProcedureStandard,
  VisitProviderStandard,
  VisitDepartmentStandard,
  VisitPreadmissionLocationStandard,
} from './visits.processor';
export {
  upcomingVisitsProcessor,
  pastVisitsProcessor,
  visitStandard,
  visitStatus,
  visitInstantMs,
} from './visits.processor';

const VISITS_PAGE = '/Visits/VisitsList';

/**
 * `GET /Visits/VisitsList` for the token, then `POST /Visits/VisitsList/LoadUpcoming`.
 *
 * The POST carries no body and no Content-Type: an empty-string body still
 * makes Node's undici add `Content-Type: text/plain`, which trips F5 Volterra
 * WAF rules on some deployments.
 */
export async function fetchUpcomingVisitsRaw(myChartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(myChartRequest);
  const token = await collector.pageToken(VISITS_PAGE + '?noCache=' + Math.random());
  const result = await collector.send({
    path: '/Visits/VisitsList/LoadUpcoming?timeZone=America%2FNew_York&ComponentNumber=5&noCache=' + Math.random(),
    method: 'POST',
    headers: { __requestverificationtoken: token },
  });
  requireJsonBody(result, '/Visits/VisitsList/LoadUpcoming');
  return collector.toRaw();
}

/** What `fetchUpcomingVisitsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processUpcomingVisits = processorFor(upcomingVisitsProcessor, 'fetchUpcomingVisitsRaw');

/** `fetchUpcomingVisitsRaw`, then `processUpcomingVisits` in `mode` (default `json`). */
export async function upcomingVisits<M extends OutputMode = 'json'>(myChartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<UpcomingVisitsStandard | null, M>> {
  return processUpcomingVisits(await fetchUpcomingVisitsRaw(myChartRequest), mode);
}

// Hard cap on how many LoadPast pages one call will request. MyChart returns
// 10 visits per organization per page, so 50 pages covers ~500 visits per
// organization, while still guaranteeing termination on accounts with huge
// histories. `hasOlderVisits` says when it was hit.
const MAX_PAST_VISIT_PAGES = 50;

/** One visit as LoadPast carries it, before the processor standardizes it. */
export type PastVisitRaw = NonNullable<NonNullable<VisitsLoadPast['List']>[string]['List']>[number];

/**
 * How far a past-visits walk goes. Defaults exhaust the list (to
 * `MAX_PAST_VISIT_PAGES`), as before. Visits arrive newest-first, so a
 * refresh pull can stop at the first page holding a visit it already has:
 * that page is still recorded whole, and no older page is requested.
 */
export interface PastVisitsOptions {
  /** Page cap for this call, replacing the default. */
  maxPages?: number;
  /** Stop after the first page containing a visit this returns true for. */
  stopWhen?: (visit: PastVisitRaw) => boolean;
}

/**
 * `oldestRenderedDate` is required on the query string, and MyChart does
 * nothing with it (#190) — the request that carries "1970" and the one that
 * carries "two years ago" come back with the same 10 visits. In Epic's own
 * page it is the browser reporting how far down it has already rendered, not
 * a filter. Pinned to the epoch so it can never be mistaken for one.
 */
const OLDEST_RENDERED_DATE = new Date(0).toISOString();

/**
 * Fetch every `LoadPast` page and record each one.
 *
 * Each response carries `HasMoreData` per organization and a top-level
 * `SerializedIndex` continuation token that must be echoed back to get the
 * next 10 (issue #189), so the walk runs to exhaustion: it stops when no
 * organization has more data, when the token is missing or stops advancing,
 * or at `MAX_PAST_VISIT_PAGES`. The pages are NOT merged here — the processor
 * does that — so `raw` mode is the envelope of every page fetched.
 */
export async function fetchPastVisitsRaw(myChartRequest: MyChartRequest, options?: PastVisitsOptions): Promise<RawResponse> {
  const collector = new RawCollector(myChartRequest);
  const token = await collector.pageToken(VISITS_PAGE + '?noCache=' + Math.random());

  const pageLimit = options?.maxPages ?? MAX_PAST_VISIT_PAGES;
  let serializedIndex: string | undefined;
  let pagesFetched = 0;
  while (pagesFetched < pageLimit) {
    let path =
      '/Visits/VisitsList/LoadPast?loadpast=1&searchString=&oldestRenderedDate=' +
      OLDEST_RENDERED_DATE +
      '&ComponentNumber=7&noCache=' +
      Math.random();
    if (serializedIndex) path += '&serializedIndex=' + encodeURIComponent(serializedIndex);

    // Same WAF-safe shape as LoadUpcoming: no body, no Content-Type.
    const result = await collector.send({ path, method: 'POST', headers: { __requestverificationtoken: token } });
    requireJsonBody(result, '/Visits/VisitsList/LoadPast');
    pagesFetched++;

    const page = rec<VisitsLoadPast>(result.body);
    // A non-container response (a literal null, a login interstitial that
    // happened to be JSON) cannot be paged; it is in the envelope as-is.
    if (!page.List) break;

    // Called rather than passed by reference: `rec` is overloaded, and a bare
    // reference resolves to the typed overload with nothing to infer from.
    const orgs = Object.values(rec(page.List)).map((org) => rec(org));
    if (!orgs.some((org) => bool(org.HasMoreData))) break;
    if (options?.stopWhen) {
      const stop = options.stopWhen;
      if (orgs.some((org) => list(org.List).some((visit) => stop(rec<PastVisitRaw>(visit))))) break;
    }

    const next = text(page.SerializedIndex);
    if (!next || next === serializedIndex) break; // no cursor, or a stuck one
    serializedIndex = next;
  }

  if (pagesFetched >= pageLimit) {
    logger.debug(`pastVisits: hit page cap (${pageLimit}); some older visits may be omitted`);
  }
  return collector.toRaw();
}

/** What `fetchPastVisitsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processPastVisits = processorFor(pastVisitsProcessor, 'fetchPastVisitsRaw');

/** `fetchPastVisitsRaw`, then `processPastVisits` in `mode` (default `json`). */
export async function pastVisits<M extends OutputMode = 'json'>(myChartRequest: MyChartRequest, options: PastVisitsOptions & ModeOption<M> = {}): Promise<ModeOutput<PastVisitsStandard | null, M>> {
  return processPastVisits(await fetchPastVisitsRaw(myChartRequest, options), options.mode);
}
