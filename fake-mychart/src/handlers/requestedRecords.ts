// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The Requested Records activity and the EHI request that feeds it —
 * `scrapers/myChart/chart/requestedRecords/` and the write half of
 * `scrapers/myChart/chart/ehiExport/`.
 *
 * Shapes, and what about them is NOT a capture, are in
 * `@/data/releaseShapes`. Two behaviours here are load-bearing and both come
 * from Epic's own bundle rather than from convenience:
 *
 *   - **A submitted request lands in `pendingReleases` as `Submitted` and
 *     stays there.** No timer promotes it. Epic's status codes are known; its
 *     timeline is not, and a fake that invented one would have callers polling
 *     against a fiction.
 *   - **`existingEHIE` goes true once this record has an EHI release.** It is
 *     what Epic's own page gates its submit on — one outstanding export per
 *     record — so `GetEHIETemplates` has to report it or the scraper can
 *     never see that refusal.
 */

import { conformToShape } from '@/lib/shape';
import * as shapes from '@/data/releaseShapes';
import * as homer from '@/data/homer';
import { ehiExportTemplates } from '@/data/organization';
import { state } from '@/lib/state';
import { NextResponse, type NextRequest } from 'next/server';
import { activeReleases } from './records';
import { readJsonBody, asString } from './messages';
import { json } from './respond';
import type { ExactRoutes } from './types';

type Release = Record<string, unknown>;

/** Every release on this record, whichever list it is in. */
function allReleases(request: NextRequest): Release[] {
  const store = activeReleases(request);
  return [...store.pendingReleases, ...store.currentReleases, ...store.pastReleases] as Release[];
}

/**
 * What `existingEHIE` reports: this record has a **live** EHI release — one
 * still being built, or finished and not yet expired.
 *
 * **Epic's exact predicate is unknown.** Its bundle only shows what the flag
 * *does*: true replaces the request form with a banner linking to Requested
 * Records, so one outstanding export per record. "Live" is the narrowest
 * reading that produces that behaviour — a past release has nothing to collect
 * and could not sensibly block a new request. Whether a real instance also
 * counts expired ones has never been observed.
 */
export function hasEhiRelease(request: NextRequest): boolean {
  const store = activeReleases(request);
  return [...store.pendingReleases, ...store.currentReleases].some(r => (r as Release).type === 'EHI');
}

export const requestedRecordsGet: ExactRoutes = {
  // The download link Epic's own row builds, query string and all.
  'documents/released/download': downloadReleasePackage,
};

export const requestedRecordsPost: ExactRoutes = {
  'api/requested-records/getreleaserecords': ({ request }) =>
    json(conformToShape(shapes.getReleaseRecords, activeReleases(request))),

  /**
   * The consent text Epic requires before a request can be sent. Its bundle
   * reads one field off the payload and nothing else.
   */
  'api/release-of-information/getehielegaltext': () =>
    json(conformToShape(shapes.getEhieLegalText, {
      legalText:
        '<p>By submitting this request you authorize the release of your electronic health information ' +
        'to yourself. The package may contain sensitive information.</p>',
    })),

  /**
   * `CreateROIRelease` — the submit, shared by the EHI export and the ordinary
   * release-of-information flow; `isEhie` picks between them.
   *
   * **The response body is unobserved**, so this answers the minimum and the
   * scraper reads none of it: it confirms the request by re-reading
   * `GetReleaseRecords`, where this appends the new row. That is the whole
   * point of the endpoint pair for a write nobody has watched land.
   */
  'api/release-of-information/createroirelease': async ({ request }) => {
    const body = await readJsonBody(request);
    const isEhie = body.isEhie === true;
    const templateId = asString(body.templateID);
    const isNoBuildEhie = body.isNoBuildEhie === true;

    if (isEhie) {
      if (hasEhiRelease(request)) return json({ success: false, error: 'An EHI export request already exists.' }, 400);
      // A build instance needs a template it actually offers; a no-build one
      // sends an empty templateID, and Epic's page never offers it a choice.
      const offered = ehiExportTemplates.ehieTemplates.map(t => t.id);
      if (!isNoBuildEhie && !offered.includes(templateId)) {
        return json({ success: false, error: 'Unknown EHI export template.' }, 400);
      }
    }

    state.releaseIdCounter++;
    const releaseId = `REL-${isEhie ? 'EHI' : 'ROI'}-${String(state.releaseIdCounter).padStart(4, '0')}`;
    activeReleases(request).pendingReleases.push({
      releaseId,
      // Epic fills neither until the package exists, and `isDownloadable`
      // plus `expireDateAndTime` are the two halves of its download gate.
      documentId: '',
      packageName: '',
      title: '',
      description: isEhie
        ? ehiExportTemplates.ehieTemplates.find(t => t.id === templateId)?.description ?? ''
        : '',
      type: isEhie ? 'EHI' : '',
      status: '1',
      requestDate: todayMMDDYYYY(),
      expireDateAndTime: '',
      isDownloadable: false,
      isEncrypted: false,
      password: '',
      recipient: '',
      requester: '',
    });
    return json({ success: true });
  },
};

/** `MM/DD/YYYY`, the format every date on this activity is in. */
function todayMMDDYYYY(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(now.getMonth() + 1)}/${pad(now.getDate())}/${now.getFullYear()}`;
}

/**
 * `GET /Documents/Released/Download?releaseId=…&docId=…&downloadedFileName=…`
 *
 * Epic's own row builds exactly this link from the release it is rendering.
 * A release with no package behind it — one still pending, or an expired one
 * whose bytes are gone — answers **200 with an empty body**, as the DCS
 * download route does for an id it will not serve, rather than a 404. A client
 * that trusts the status code saves a zero-byte file, which is the behaviour
 * worth modelling.
 */
function downloadReleasePackage({ request }: { request: NextRequest }): NextResponse {
  const releaseId = request.nextUrl.searchParams.get('releaseId') ?? '';
  const docId = request.nextUrl.searchParams.get('docId') ?? '';
  const release = allReleases(request).find(r => r.releaseId === releaseId);
  const file = release && release.documentId === docId && docId ? homer.releasePackageFiles[docId] : undefined;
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
