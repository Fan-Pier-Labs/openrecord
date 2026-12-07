// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The bytes of one finished record release — for an EHI export, the whole
 * chart in one package.
 *
 * Epic's own row builds the link from three fields of the release it is
 * rendering, so this reads the activity first and takes all three from the
 * release the caller named. The alternative — three opaque ids as parameters —
 * asks a caller to copy `releaseId`, `documentId` and `packageName` verbatim
 * and silently serves the wrong release, or nothing, if any of them is wrong.
 * One list call per download is the cheaper mistake.
 *
 * It also means the refusal can say *why* there is no file: a release still
 * processing, one that failed, and one that expired are three different
 * answers to "where is my record", and all three are 200s here.
 */

import { makeAuthenticatedRequest } from '../../core/makeAuthenticatedRequest';
import type { MyChartRequest } from '../../core/myChartRequest';
import type { RequestConfig } from '../../core/types';
import { describeResponseFailure, RawCollector } from '../../core/rawResponse';
import { safeFileName } from '../../core/safeFileName';
import type { FilePayload } from '../../core/filePayload';
import { DetailedError } from '../../../../shared/detailedError';
import type { MyChartErrorCode } from '../../../../shared/errorCodes';
import { collectRequestedRecords } from './requestedRecords';
import { releasesFrom } from './requestedRecords.processor';
import type { ReleaseRecordStandard } from './standardized.types';

/** A downloaded release package, and what MyChart said about it. */
export interface ReleaseFile extends FilePayload {
  releaseId: string;
  /** MyChart's own name for the package, before `fileName` made it safe. */
  packageName: string;
  /**
   * The password the package is encrypted with, when MyChart reported one.
   * An EHI export is a ZIP; without this the caller cannot open it.
   */
  password: string | null;
  /** `statusDescription` of the release at the moment it was downloaded. */
  status: string | null;
}

/**
 * `Content-Disposition: attachment; filename="MyRecord.zip"` — the name a
 * browser would save. Same header the DCS route sends, read the same way.
 */
function dispositionFileName(header: string): string {
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(header);
  return match ? decodeURIComponent(match[1]!.trim()) : '';
}

/** Why this release has no file to serve, in the patient's terms. */
function noFileReason(release: ReleaseRecordStandard): string {
  const status = release.statusDescription ?? release.status;
  if (release.status === '1' || release.status === '7' || release.status === '8') {
    return (
      `it is still being prepared (MyChart reports it as "${status}"). Epic assembles the package ` +
      'server-side and offers no estimate; check again with get_requested_records.'
    );
  }
  if (release.status === '5' || release.status === '6') {
    return (
      `MyChart reports it as "${status}", so no package was produced. Requesting it again is the only ` +
      'remedy from here; if it keeps failing, the health system\'s medical-records office has to run it.'
    );
  }
  if (release.status === '3' || release.status === '4') {
    return `MyChart reports it as "${status}" — the download window has closed, so a new request is needed.`;
  }
  return (
    `MyChart offers no download for it${status ? ` (status "${status}")` : ''}. A release is downloadable ` +
    'only while it is available and unexpired.'
  );
}

/**
 * Download the release `releaseId` — a `releaseId` from
 * `get_requested_records` — from the active patient record.
 */
export async function downloadRequestedRecord(
  mychartRequest: MyChartRequest,
  releaseId: string,
): Promise<ReleaseFile> {
  const collector = new RawCollector(mychartRequest);
  const releases = releasesFrom(await collectRequestedRecords(collector));

  const release = releases.find((r) => r.releaseId === releaseId);
  if (!release) {
    const known = releases.map((r) => r.releaseId).filter((id): id is string => id !== null);
    throw new DetailedError(
      `MyChart lists no record release ${releaseId} on the active patient record.`,
      `MyChart lists no record release ${releaseId} on the active patient record. ` +
        (known.length
          ? `It lists ${known.length}: ${known.join(', ')}. Take the id from a \`releaseId\` in ` +
            'get_requested_records, copied verbatim, and check the right patient is active.'
          : 'It lists none at all — nothing has been requested on this record, or the request was made ' +
            'on a different one. request_ehi_export starts an export; check the right patient is active.'),
      'MYCHART_NO_SUCH_DOCUMENT',
    );
  }

  if (!release.canDownload || !release.documentId) {
    const reason = noFileReason(release);
    throw new DetailedError(
      `MyChart serves no file for record release ${releaseId}: ${reason}`,
      `MyChart serves no file for record release ${releaseId}: ${reason}`,
      'MYCHART_DOCUMENT_NOT_RELEASED',
    );
  }

  const query =
    `releaseId=${encodeURIComponent(releaseId)}` +
    `&docId=${encodeURIComponent(release.documentId)}` +
    `&downloadedFileName=${encodeURIComponent(release.packageName ?? '')}`;
  const config: RequestConfig = { path: `/Documents/Released/Download?${query}` };
  const response = await makeAuthenticatedRequest(mychartRequest, config);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const contentType = response.headers.get('content-type') ?? '';

  const fail = (detail: string, code: MyChartErrorCode = 'MYCHART_DOWNLOAD_FAILED'): never => {
    throw new DetailedError(
      `MyChart answered the download of record release ${releaseId} with ${detail}; nothing was downloaded.`,
      `MyChart answered the download of record release ${releaseId} with ${detail}; nothing was downloaded.`,
      code,
    );
  };
  const failure = describeResponseFailure(response, new TextDecoder().decode(bytes.subarray(0, 4096)), config);
  if (failure) fail(failure.reason, failure.code);
  // The DCS route answers an id it will not serve with a 200 and an empty
  // body rather than a 404; this route has never been watched refusing one,
  // so both of its plausible refusals are checked instead of assumed away.
  if (bytes.length === 0) fail('an empty body');
  if (contentType.includes('text/html')) fail('a web page instead of the package');

  const named = dispositionFileName(response.headers.get('content-disposition') ?? '') || (release.packageName ?? '');
  return {
    fileName: safeFileName(named, 'record-release.zip'),
    mimeType: contentType.split(';')[0]!.trim() || 'application/zip',
    bytes,
    releaseId,
    packageName: release.packageName ?? '',
    password: release.password,
    status: release.statusDescription,
  };
}
