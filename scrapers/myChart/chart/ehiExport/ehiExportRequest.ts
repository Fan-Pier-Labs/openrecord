// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Ask MyChart to build an EHI export: the 21st Century Cures Act
 * "export your whole record" request.
 *
 * **This write verifies itself.** The rule for a write whose landing nobody
 * has watched is that it ships no scraper
 * (`docs/processor-layer-todo.md` §1a) — an endpoint that ignored the body
 * still answers 200, and the patient then believes their record is on the way.
 * Epic's own activity has a way out of that: submitting navigates to Requested
 * Records, where the new release is a row. So this reads that activity before
 * submitting and again after, and reports success only for a release that was
 * not there before. A `CreateROIRelease` that MyChart ignored leaves the list
 * unchanged, and this throws rather than claiming anything.
 *
 * The request shape is Epic's, read off `epic.px.client.release-of-information.js`
 * on 9 live instances where it was identical; see
 * [`README.md`](README.md) for every endpoint and every quirk.
 */

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector } from '../../core/rawResponse';
import { rec, text, list, bool } from '../../processors/read';
import { DetailedError } from '../../../../shared/detailedError';
import { collectRequestedRecords } from '../requestedRecords/requestedRecords';
import { releasesFrom } from '../requestedRecords/requestedRecords.processor';
import type { ReleaseRecordStandard } from '../requestedRecords/standardized.types';
import type { GetEhiETemplates } from './mychart.types';

/** The release-of-information activity page, for its antiforgery token. */
const ROI_PAGE = '/app/release-of-information';

export interface EhiExportRequestResult {
  /** Always true: anything else throws. */
  submitted: true;
  /** The template the export was requested against, or null on a no-build instance. */
  templateId: string | null;
  templateName: string | null;
  /** The row the request became in Requested Records. */
  release: ReleaseRecordStandard;
  /**
   * The consent text MyChart required before the request could be sent, as
   * MyChart worded it. Recorded because agreeing to it is part of submitting.
   */
  legalText: string;
  message: string;
}

/** Templates, plus the two flags that decide whether a request is possible at all. */
async function readTemplates(collector: RawCollector, token: string) {
  const body = rec<GetEhiETemplates>(await collector.postJson('/api/release-of-information/GetEHIETemplates', token, {}));
  return {
    isNoBuildEhie: bool(body.isNoBuildEhie),
    existingEHIE: bool(body.existingEHIE),
    templates: list(body.ehieTemplates).map((value) => {
      const t = rec(value);
      return { id: text(t.id), name: text(t.name), description: text(t.description) };
    }),
  };
}

/**
 * Request an EHI export of the active patient record.
 *
 * `templateId` is a template `id` from `get_ehi_export`. It may be omitted
 * when the instance offers exactly one template, or none at all with
 * `isNoBuildEhie` set — Epic's own page submits an empty `templateID` in that
 * case, which is the whole record rather than a built subset.
 */
export async function requestEhiExport(
  mychartRequest: MyChartRequest,
  options: { templateId?: string | undefined; comment?: string | undefined } = {},
): Promise<EhiExportRequestResult> {
  const collector = new RawCollector(mychartRequest);

  // Before: whatever this record already has, so the new row is identifiable
  // by its absence here rather than by trusting the submit's own 200.
  const before = new Set(
    releasesFrom(await collectRequestedRecords(collector))
      .map((r) => r.releaseId)
      .filter((id): id is string => id !== null),
  );

  const token = await collector.pageToken(ROI_PAGE);
  const { isNoBuildEhie, existingEHIE, templates } = await readTemplates(collector, token);

  if (existingEHIE) {
    throw new DetailedError(
      'This MyChart record already has an EHI export request on file, and MyChart allows only one at a time.',
      'This MyChart record already has an EHI export request on file, and MyChart allows only one at a time. ' +
        'Use get_requested_records to see where it is, and download_requested_record once it is available. ' +
        'Nothing was submitted.',
      'MYCHART_EHI_EXPORT_ALREADY_REQUESTED',
    );
  }

  const requested = (options.templateId ?? '').trim();
  let template = { id: '', name: '', description: '' };
  if (isNoBuildEhie) {
    // Epic sends an empty templateID here: there is nothing to pick between.
    if (requested) {
      throw new DetailedError(
        'This MyChart offers no EHI export templates to choose between, so no template_id can be sent.',
        'This MyChart offers no EHI export templates to choose between (`isNoBuildEhie`), so no template_id ' +
          `can be sent; it exports the whole record. Call request_ehi_export again with no template_id. ` +
          'Nothing was submitted.',
        'MYCHART_NO_SUCH_EHI_TEMPLATE',
      );
    }
  } else if (templates.length === 0) {
    throw new DetailedError(
      'This MyChart instance offers no EHI export: it serves the activity but publishes no template.',
      'This MyChart instance offers no EHI export: it serves the release-of-information activity but ' +
        'publishes no template and does not export the whole record either. Coverage is uneven per ' +
        'deployment — the health system\'s medical-records office is the only route to a full export here. ' +
        'Nothing was submitted.',
      'MYCHART_EHI_EXPORT_UNAVAILABLE',
    );
  } else {
    const found = requested
      ? templates.find((t) => t.id === requested)
      : templates.length === 1
        ? templates[0]
        : undefined;
    if (!found) {
      const offered = templates.map((t) => `${t.id} (${t.name})`).join(', ');
      throw new DetailedError(
        requested
          ? 'That template id is not one this MyChart offers for an EHI export.'
          : 'This MyChart offers more than one EHI export template, so one has to be named.',
        (requested
          ? `This MyChart offers no EHI export template ${requested}.`
          : 'This MyChart offers more than one EHI export template, so template_id has to say which.') +
          ` It offers: ${offered}. get_ehi_export lists them with their descriptions. Nothing was submitted.`,
        'MYCHART_NO_SUCH_EHI_TEMPLATE',
      );
    }
    template = found;
  }

  // Epic gates its own submit button on this call: the patient agrees to the
  // text it returns, so a request goes nowhere without it.
  const legalBody = rec(
    await collector.postJson('/api/release-of-information/GetEHIELegalText', token, {
      templateID: template.id,
      PageNonce: '',
    }),
  );

  await collector.postJson('/api/release-of-information/CreateROIRelease', token, {
    patientComment: options.comment ?? '',
    isNoBuildEhie,
    templateID: template.id,
    isEhie: true,
  });

  // After: the row the request became. This, not the 200 above, is the proof.
  const after = releasesFrom(await collectRequestedRecords(collector));
  const created = after.find((r) => r.releaseId !== null && !before.has(r.releaseId));

  if (!created) {
    throw new DetailedError(
      'MyChart accepted the EHI export request and then listed no such request, so nothing was submitted.',
      'MyChart answered the EHI export request with a success and then listed no new request in Requested ' +
        'Records, which is what an instance that ignored the request looks like. Treat the export as NOT ' +
        'requested and do not report it as submitted. Requesting it in MyChart directly, or through the ' +
        'health system\'s medical-records office, is the way through. ' +
        'Please report this instance so the request can be fixed for it.',
      'MYCHART_WRITE_NOT_CONFIRMED',
    );
  }

  return {
    submitted: true,
    templateId: template.id || null,
    templateName: template.name || null,
    release: created,
    legalText: text(legalBody.legalText),
    message:
      `MyChart has the EHI export request and lists it as "${created.statusDescription ?? created.status}". ` +
      'Epic assembles the package server-side and gives no estimate; get_requested_records reports when it ' +
      'is available, and download_requested_record then fetches it.',
  };
}
