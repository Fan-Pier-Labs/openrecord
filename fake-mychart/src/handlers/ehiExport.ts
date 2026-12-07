// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * `GetEHIETemplates` — what EHI export this instance offers, and whether this
 * record already has one.
 *
 * The templates are organization-level (`@/data/organization`), never
 * per-patient: they are what the instance was built with. `existingEHIE` is
 * the one per-record field, and it is not a fixture value either — it reports
 * whether this record already has a live EHI release, which is what Epic's own
 * page gates its submit button on. Serving the fixture's constant instead
 * would make that refusal unreachable.
 */

import { conformToShape } from '@/lib/shape';
import * as shapes from '@/data/realShapes';
import { ehiExportTemplates } from '@/data/organization';
import { hasEhiRelease } from './requestedRecords';
import { json } from './respond';
import type { ExactRoutes } from './types';

export const ehiExportPost: ExactRoutes = {
  'api/release-of-information/getehietemplates': ({ request }) =>
    json(conformToShape(shapes.getEhiETemplates, {
      ...ehiExportTemplates,
      existingEHIE: hasEhiRelease(request),
    })),
};
