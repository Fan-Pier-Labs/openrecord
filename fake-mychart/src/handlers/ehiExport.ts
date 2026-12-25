// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { conformToShape } from '@/lib/shape';
import * as shapes from '@/data/realShapes';
import { state } from '@/lib/state';
import { readJsonBody, asString } from './messages';
import { pendingReleases } from './requestedRecords';
import { aspNetFailure, json } from './respond';
import type { ExactRoutes, HandlerContext } from './types';

export const ehiExportPost: ExactRoutes = {
  'api/release-of-information/getehietemplates': ({ ds }) => json(conformToShape(shapes.getEhiETemplates, ds.ehiExport)),
  'api/release-of-information/createroirelease': createRoiRelease,
};

/**
 * `CreateROIRelease` — the submit behind both the ROI form and the EHI export.
 *
 * **Observed on three real instances**, each answering a bare `true` and then
 * filing the release below. What this models:
 *
 *  - the body it sends — `{ templateID, patientComment, isEhie, isNoBuildEhie }`
 *    for an EHI export, verified on 171 instances. A body missing any of them
 *    is **refused**, not accepted: the reason `request_refill` was withdrawn
 *    is that this fake used to answer `{ success: true }` to any body at all,
 *    so a scraper sending something real MyChart ignores passed its tests.
 *  - the answer's *truthiness*, which is all the client reads from it
 *    (`oe(e, …) => e ? navigate() : showError()`). A bare `true` is what all
 *    three answered, and no field we have never seen.
 *  - the release it files, field for field as all three filed it: **status `8`
 *    (InProgress), not `1` (Submitted)** — nothing observed has ever sat in
 *    Submitted, so a scraper must not wait for it; `packageName` already
 *    "Requested Record.zip" before any file exists; and `title`,
 *    `expireDateAndTime` and `isDownloadable` as literal **`null`**, not `''`
 *    or `false`. That last one is why `isAvailable` tests `=== true`.
 *
 * Epic's own one-at-a-time gate is NOT modelled: `existingEHIE` is what hides
 * the form in the web UI, and what the API does with a second submit has still
 * never been observed.
 */
async function createRoiRelease({ request, ds }: HandlerContext) {
  const body = await readJsonBody(request);
  const expected = ['templateID', 'patientComment', 'isEhie', 'isNoBuildEhie'];
  const isEhie = body.isEhie === true;
  if (!isEhie || expected.some(key => !(key in body))) {
    return aspNetFailure(request, 'fivehundred', 'api/release-of-information/CreateROIRelease');
  }

  const templateID = asString(body.templateID);
  const template = ds.ehiExport.ehieTemplates.find(t => t.id === templateID);
  if (body.isNoBuildEhie !== true && !template) {
    return aspNetFailure(request, 'fivehundred', 'api/release-of-information/CreateROIRelease');
  }

  const releaseId = `REL-EHI-${++state.releaseIdCounter}`;
  pendingReleases(request).push({
    releaseId,
    documentId: '',
    // Set at request time on all three, before any file exists.
    packageName: 'Requested Record.zip',
    title: null,
    description: template?.description ?? '',
    type: 'EHI',
    // Real Epic files it as InProgress, never Submitted.
    status: '8',
    // Zero-padded on all three: `12/08/2026`, not `12/8/2026`.
    requestDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }),
    requester: '',
    recipient: '',
    expireDateAndTime: null,
    isEncrypted: false,
    password: '',
    isDownloadable: null,
  });
  return json(true);
}
