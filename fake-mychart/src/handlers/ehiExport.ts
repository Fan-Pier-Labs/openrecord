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
 * **Nobody has watched this endpoint answer.** No capture holds a response,
 * and the only real verification is submitting an export against a live chart,
 * which is not something to do speculatively. So this models exactly what the
 * shipped client establishes and nothing more:
 *
 *  - the body it sends — `{ templateID, patientComment, isEhie, isNoBuildEhie }`
 *    for an EHI export, verified on 171 instances. A body missing any of them
 *    is **refused**, not accepted: the reason `request_refill` was withdrawn
 *    is that this fake used to answer `{ success: true }` to any body at all,
 *    so a scraper sending something real MyChart ignores passed its tests.
 *  - the answer's *truthiness*, which is all the client reads from it
 *    (`oe(e, …) => e ? navigate() : showError()`). A bare `true` asserts that
 *    and no field we have never seen.
 *
 * A submitted request lands in `pendingReleases`, which is the receipt the
 * scraper tells callers to check. Epic's own one-at-a-time gate is NOT
 * modelled: `existingEHIE` is what hides the form in the web UI, and what the
 * API does with a second submit has never been observed.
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
    packageName: '',
    title: '',
    description: template?.description ?? '',
    type: 'EHI',
    status: '1',
    requestDate: new Date().toLocaleDateString('en-US'),
    requester: '',
    recipient: '',
    expireDateAndTime: '',
    isEncrypted: false,
    password: '',
    isDownloadable: false,
  });
  return json(true);
}
