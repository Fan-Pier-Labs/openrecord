// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Submit an EHI export request — the write half of the 21st Century Cures Act
 * "export your whole record" surface.
 *
 * This is the one request in the library that asks a human at the hospital to
 * do work: Epic queues the export, builds it over hours to days, and releases
 * a package into the Requested Records activity. It cannot be un-submitted
 * from here, and most instances allow one at a time, so the capability is a
 * `write` that every client confirmation-gates.
 *
 * **It also emails the patient** that a records request was filed on their
 * account, so it is not a call to make to find out whether an instance
 * supports one — the patient hears about the attempt either way, and
 * `get_ehi_export` answers that question without filing anything.
 *
 * **MyChart answering is not proof the export was queued.** The shipped client
 * treats any truthy payload as success and navigates away; nothing in the
 * response says what was accepted — on every instance seen it is a bare
 * `true`. So this does not report on it: it reads Requested Records before and
 * after, returns the release that was not there before, and throws when there
 * is none. `accepted` is kept as what MyChart answered, and is not the proof.
 *
 * The exchange, and the evidence behind every field in it, is in this folder's
 * README under "Requesting an export".
 */

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { bool, list, rec, text } from '../../processors/read';
import { CodedError } from '../../../../shared/detailedError';
import { getRequestedRecords } from '../requestedRecords/requestedRecords';
import { postEhiTemplates } from './ehiExport';
import { allReleases } from '../requestedRecords/requestedRecords.processor';
import type { ReleaseStandard } from '../requestedRecords/standardized.types';
import type { GetEhiETemplates } from './mychart.types';

export interface EhiExportRequestParams {
  /**
   * A template `id` from `get_ehi_export`. It may be omitted only where the
   * instance offers exactly one; where it offers several, omitting it is
   * refused rather than guessed at.
   */
  templateId?: string;
  /** Free text filed with the request. Epic's `patientComment`. */
  comment?: string;
}

export interface EhiExportRequestResult {
  /** The template actually submitted, empty on a no-build instance. */
  templateID: string;
  /** Its name, when the instance named it. */
  templateName: string;
  /** The instance has no template build and exports its one fixed package. */
  isNoBuildEhie: boolean;
  /** Whether MyChart answered the submit with anything at all — see the module note. */
  accepted: boolean;
  /** MyChart's own answer, untouched. A bare `true` on every instance seen. */
  response: unknown;
  /**
   * The release the request became, read back out of Requested Records. This,
   * not `accepted`, is the proof: anything else throws.
   */
  release: ReleaseStandard;
}

/**
 * Ask MyChart for an EHI export of the active patient record.
 *
 * Refuses rather than submitting when the instance offers no export, or when
 * it already holds one — Epic's own form hides itself on `existingEHIE`, and a
 * second request is neither wanted nor known to be accepted.
 */
export async function requestEhiExport(
  mychartRequest: MyChartRequest,
  params: EhiExportRequestParams = {},
): Promise<{ raw: RawResponse; result: EhiExportRequestResult }> {
  const collector = new RawCollector(mychartRequest);

  // What this record holds before anything is submitted, so the new release is
  // identifiable by its absence here rather than by trusting the submit's 200.
  // Its own envelope, not this collector's: two reads of one path in one
  // envelope are indistinguishable to `bodyOf`, which answers with the first.
  const before = new Set(
    allReleases(await getRequestedRecords(mychartRequest))
      .map((r) => r.releaseId)
      .filter((id): id is string => id !== null),
  );
  const token = await collector.pageToken('/app/release-of-information');
  const templates = rec<GetEhiETemplates>(await postEhiTemplates(collector, token));

  const isNoBuildEhie = bool(templates.isNoBuildEhie);
  if (bool(templates.existingEHIE)) {
    throw new CodedError(
      'MYCHART_EHI_EXPORT_EXISTS',
      'MyChart already holds an EHI export request for the active patient record, and Epic offers the ' +
        'request form only when there is none. Nothing was submitted. ' +
        'get_requested_records shows the existing one and whether it is ready to download.',
    );
  }

  const offered = list(templates.ehieTemplates).map((value) => {
    const t = rec(value);
    return { id: text(t.id), name: text(t.name) };
  });
  if (!isNoBuildEhie && offered.length === 0) {
    throw new CodedError(
      'MYCHART_EHI_EXPORT_UNAVAILABLE',
      'This MyChart instance offers no EHI export template, so there is nothing to request. ' +
        'Nothing was submitted. Coverage is per-organization: get_ehi_export reports what this one offers.',
    );
  }

  // A named id is checked against the list rather than posted blind: an id
  // MyChart does not know is a 200 that exports nothing.
  //
  // Epic's form preselects the first template, but a person reading that form
  // sees the others; an API caller does not. One real instance offers exactly
  // two — a record *with* certain sensitive data (drug and STI results,
  // genetics, behavioural health, psych visits) and one without — so picking
  // either silently is the wrong answer in both directions. Ask instead.
  if (isNoBuildEhie && params.templateId) {
    throw new CodedError(
      'MYCHART_NO_SUCH_EHI_TEMPLATE',
      'This MyChart instance offers no EHI export templates to choose between, so template_id cannot be ' +
        'sent; it exports the whole record. Nothing was submitted — call request_ehi_export again with no ' +
        'template_id.',
    );
  }
  const chosen = isNoBuildEhie
    ? undefined
    : params.templateId
      ? offered.find((t) => t.id === params.templateId)
      : offered.length === 1
        ? offered[0]
        : undefined;
  if (!isNoBuildEhie && !chosen) {
    const list_ = offered.map((t) => `${t.id} (${t.name})`).join(', ');
    throw new CodedError(
      'MYCHART_NO_SUCH_EHI_TEMPLATE',
      (params.templateId
        ? `This MyChart instance offers no EHI export template with id ${params.templateId}.`
        : 'This MyChart instance offers more than one EHI export template, so template_id has to say ' +
          'which — they are not interchangeable; one may hold sensitive data another leaves out.') +
        ` It offers: ${list_}. Nothing was submitted — get_ehi_export lists them with their descriptions.`,
    );
  }

  const templateID = isNoBuildEhie ? '' : chosen!.id;
  const response = await collector.postJson('/api/release-of-information/CreateROIRelease', token, {
    patientComment: params.comment ?? '',
    isNoBuildEhie,
    templateID,
    isEhie: true,
  });

  // The 200 above is not the proof. Epic answers this endpoint with a bare
  // `true` — no id, no echo of the body — so an instance that ignored the
  // request is indistinguishable from one that took it, which is exactly how
  // `request_refill` came to report submissions that never happened. Epic's
  // own page navigates to Requested Records after submitting; so do we, and
  // the row that was not there before is the receipt.
  const after = allReleases(await getRequestedRecords(mychartRequest));
  const created = after.find((r) => r.releaseId !== null && !before.has(r.releaseId));
  if (!created) {
    throw new CodedError(
      'MYCHART_WRITE_NOT_CONFIRMED',
      'MyChart answered the EHI export request with a success and then listed no new request in Requested ' +
        'Records, which is what an instance that ignored it looks like. Treat the export as NOT requested ' +
        'and do not tell the patient it is coming. Asking in MyChart directly, or through the health ' +
        "system's medical-records office, is the way through.",
    );
  }

  return {
    raw: collector.toRaw(),
    result: {
      templateID,
      templateName: isNoBuildEhie ? '' : chosen!.name,
      isNoBuildEhie,
      accepted: Boolean(response),
      response,
      release: created,
    },
  };
}
