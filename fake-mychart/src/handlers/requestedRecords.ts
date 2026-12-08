// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The Requested Records activity: the status poll and the download behind
 * MyChart's EHI export, VDT "download my record" and ROI releases.
 *
 * **No `realShapes` skeleton stands behind these two routes**, because no
 * capture archive holds a response for either. The field set comes from
 * `epic.px.client.requested-records.js` — the shipped client's own
 * destructuring, read on 171 real instances — and `homer.requestedRecords` is
 * shaped to it. `conformToShape` is deliberately not used here: it would
 * dress a modelled fixture in the authority of a capture.
 *
 * What IS faithful, and is what the scraper is tested against:
 *  - the two endpoint paths and the download URL's query parameters
 *  - the status digits (Epic's own `ReleaseStatus` enum)
 *  - a download route that answers an id it does not hold with a **200 and an
 *    empty body**, the way the Document Center's own route does, so a client
 *    trusting the status code saves a zero-byte medical record
 */

import * as homer from '@/data/homer';
import { state } from '@/lib/state';
import { NextResponse } from 'next/server';
import { activeRecordId } from './records';
import { json } from './respond';
import type { ExactRoutes, HandlerContext } from './types';

/** Releases filed during this session for the record the session is in. */
export function pendingReleases(request: HandlerContext['request']): Array<Record<string, unknown>> {
  const recordId = activeRecordId(request);
  state.pendingReleasesByRecord[recordId] ??= [];
  return state.pendingReleasesByRecord[recordId]!;
}

export const requestedRecordsGet: ExactRoutes = {
  'documents/released/download': downloadRelease,
};

export const requestedRecordsPost: ExactRoutes = {
  /**
   * The seeded released and expired releases come from the per-record dataset;
   * anything submitted this session is pending. Takes no body — the activity
   * posts `{}` and the list is scoped server-side to the active record.
   */
  'api/requested-records/getreleaserecords': ({ request, ds }) => json({
    ...ds.requestedRecords,
    pendingReleases: [...ds.requestedRecords.pendingReleases, ...pendingReleases(request)],
  }),
};

/**
 * `GET /Documents/Released/Download?releaseId=…&docId=…&downloadedFileName=…`
 * — what Epic's own download button navigates to. A release the record does
 * not hold, and one with no file behind it, both answer 200 with an empty
 * body rather than a 404.
 */
function downloadRelease({ request, ds }: HandlerContext): NextResponse {
  const releaseId = request.nextUrl.searchParams.get('releaseId') ?? '';
  const held = [...ds.requestedRecords.currentReleases, ...pendingReleases(request)]
    .some(r => r.releaseId === releaseId);
  const file = held ? homer.releasePackages[releaseId] : undefined;
  if (!file) return new NextResponse(null, { status: 200 });
  const bytes = Buffer.from(file.base64, 'base64');
  return new NextResponse(bytes, {
    status: 200,
    headers: {
      'Content-Type': file.mimeType,
      'Content-Length': String(bytes.length),
      'Content-Disposition': `attachment; filename="${file.fileName}"`,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}
