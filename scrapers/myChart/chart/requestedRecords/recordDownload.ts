// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The bytes of one released package — an EHI export, a "download my record"
 * VDT bundle, or an ROI release.
 *
 * `GET /Documents/Released/Download?releaseId=…&docId=…&downloadedFileName=…`,
 * which is what Epic's own download button navigates to. It is a plain
 * authenticated GET: no form post, no browser-only step, nothing a non-browser
 * client cannot send.
 *
 * It reads the release list first, which costs one extra POST and buys three
 * things the link cannot be built without: `docId` and `downloadedFileName`
 * (both come off the row, not from the caller), and a refusal with a reason
 * when the package is not downloadable. Guessing the link instead would get a
 * 200 with an empty body, which is how a caller ends up saving a zero-byte
 * medical record.
 */

import { makeAuthenticatedRequest } from '../../core/makeAuthenticatedRequest';
import type { MyChartRequest } from '../../core/myChartRequest';
import type { RequestConfig } from '../../core/types';
import type { FilePayload } from '../../core/filePayload';
import { describeResponseFailure, RawCollector } from '../../core/rawResponse';
import { dispositionFileName, safeFileName } from '../../core/safeFileName';
import { CodedError, DetailedError } from '../../../../shared/detailedError';
import type { MyChartErrorCode } from '../../../../shared/errorCodes';
import { allReleases, isAvailable, requestedRecordsProcessor, type ReleaseStandard } from './requestedRecords.processor';
import { REQUESTED_RECORDS_PAGE } from './requestedRecords';

/** A downloaded package: the file, plus which release it came from. */
export interface RequestedRecordFile extends FilePayload {
  /** The `releaseId` from `get_requested_records` that was asked for. */
  releaseId: string;
  /** MyChart's own name for the package, before `fileName` made it safe. */
  packageName: string;
  /**
   * The password MyChart generated for an encrypted package, when it said
   * there is one. Without it the archive cannot be opened.
   */
  password: string;
}

/** Why a release the record holds still has no file to fetch. */
function refusal(release: ReleaseStandard, releaseId: string): DetailedError | null {
  if (isAvailable(release)) return null;
  const state = release.statusName ?? (release.status === null ? 'an unreported state' : `status ${release.status}`);
  const rest =
    release.isDownloadable === false
      ? ` is ${state} and MyChart says outright it is not downloadable, so there is nothing to fetch.`
      : ` is ${state} and MyChart holds no file for it yet: it has no documentId, which is what the ` +
        'download needs. Keep polling get_requested_records — a release gets one when its package is built.';
  return new DetailedError(
    `Release ${releaseId}${rest}`,
    `${release.packageName || `Release ${releaseId}`}${rest}`,
    'MYCHART_RELEASE_NOT_READY',
  );
}

/**
 * Download the released package `releaseId` — a `releaseId` from
 * `get_requested_records` — from the active patient record.
 */
export async function downloadRequestedRecord(
  mychartRequest: MyChartRequest,
  releaseId: string,
): Promise<RequestedRecordFile> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken(REQUESTED_RECORDS_PAGE);
  await collector.postJson('/api/requested-records/GetReleaseRecords', token, {});
  const records = requestedRecordsProcessor.standard(collector.toRaw());

  const release = allReleases(records).find((r) => r.releaseId === releaseId);
  if (!release) {
    throw new CodedError(
      'MYCHART_NO_SUCH_RELEASE',
      `MyChart holds no release ${releaseId} on the active patient record. ` +
        'Take the id from a `releaseId` in get_requested_records, copied verbatim, and check the right patient is active.',
    );
  }
  const refused = refusal(release, releaseId);
  if (refused) throw refused;

  const packageName = release.packageName ?? '';
  const query =
    `releaseId=${encodeURIComponent(releaseId)}` +
    `&docId=${encodeURIComponent(release.documentId ?? '')}` +
    `&downloadedFileName=${encodeURIComponent(packageName)}`;
  const config: RequestConfig = { path: `/Documents/Released/Download?${query}` };
  const response = await makeAuthenticatedRequest(mychartRequest, config);
  const bytes = new Uint8Array(await response.arrayBuffer());

  const named = (detail: string, code: MyChartErrorCode = 'MYCHART_DOWNLOAD_FAILED') =>
    new DetailedError(
      `MyChart answered the download of release ${releaseId} with ${detail}; nothing was downloaded.`,
      `MyChart answered the download of ${packageName || `release ${releaseId}`} with ${detail}; nothing was downloaded.`,
      code,
    );
  const failure = describeResponseFailure(response, new TextDecoder().decode(bytes.subarray(0, 4096)), config);
  if (failure) throw named(failure.reason, failure.code);
  // The Document Center's download route answers an id it does not hold with a
  // 200 and an empty body rather than a 404, so the status is not the check.
  if (bytes.length === 0) throw named('an empty body');

  const contentType = response.headers.get('content-type') ?? '';
  return {
    fileName: safeFileName(dispositionFileName(response.headers.get('content-disposition') ?? '') || packageName, 'record-release.zip'),
    mimeType: contentType.split(';')[0]!.trim(),
    bytes,
    releaseId,
    packageName,
    password: release.password ?? '',
  };
}
