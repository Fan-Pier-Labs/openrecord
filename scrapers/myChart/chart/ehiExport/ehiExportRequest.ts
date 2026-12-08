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
 * **MyChart answering is not proof the export was queued.** The shipped client
 * treats any truthy payload as success and navigates away; nothing in the
 * response says what was accepted. So `accepted` reports what MyChart
 * answered, not what it did, and the receipt is `get_requested_records` — a
 * submitted export appears in `pendingReleases` with `type: 'EHI'`. That is
 * the check a caller must make before telling a patient the export is coming.
 *
 * The exchange, and the evidence behind every field in it, is in this folder's
 * README under "Requesting an export".
 */

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { bool, list, rec, text } from '../../processors/read';
import { CodedError } from '../../../../shared/detailedError';
import type { GetEhiETemplates } from './mychart.types';

export interface EhiExportRequestParams {
  /**
   * A template `id` from `get_ehi_export`. Omitted, the first template the
   * instance offers is used — which is what Epic's own form preselects.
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
  /** MyChart's own answer, untouched. */
  response: unknown;
  /** What a caller must do next to learn whether the export is really queued. */
  confirmWith: string;
}

const CONFIRM =
  'Call get_requested_records: a queued export appears in pendingReleases with type "EHI". ' +
  'Until it does, the request has not been confirmed — do not report the export as submitted.';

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
  const token = await collector.pageToken('/app/release-of-information');
  const templates = rec<GetEhiETemplates>(await collector.postJson('/api/release-of-information/GetEHIETemplates', token, {}));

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

  // Epic's form preselects the first template; a caller that names one gets it
  // checked against the list rather than posted blind, because an id MyChart
  // does not know is a 200 that exports nothing.
  const chosen = params.templateId
    ? offered.find((t) => t.id === params.templateId)
    : offered[0];
  if (!isNoBuildEhie && !chosen) {
    throw new CodedError(
      'MYCHART_EHI_EXPORT_UNAVAILABLE',
      `This MyChart instance offers no EHI export template with id ${params.templateId}. Nothing was submitted. ` +
        `It offers ${offered.length === 0 ? 'none' : offered.map((t) => t.id).join(', ')} — take the id from get_ehi_export.`,
    );
  }

  const templateID = isNoBuildEhie ? '' : chosen!.id;
  const response = await collector.postJson('/api/release-of-information/CreateROIRelease', token, {
    patientComment: params.comment ?? '',
    isNoBuildEhie,
    templateID,
    isEhie: true,
  });

  return {
    raw: collector.toRaw(),
    result: {
      templateID,
      templateName: isNoBuildEhie ? '' : chosen!.name,
      isNoBuildEhie,
      // The shipped client's own test: a truthy payload means submitted.
      accepted: Boolean(response),
      response,
      confirmWith: CONFIRM,
    },
  };
}
