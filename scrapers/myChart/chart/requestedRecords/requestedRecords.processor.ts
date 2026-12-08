// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Requested-records processor: the three release lists, each release's status
 * spelled out, and the ids a download needs.
 *
 * `statusName` is derived — MyChart's `status` is a bare digit, and a caller
 * polling for an export needs to know whether `4` means "ready" or "expired".
 * The digit stays untouched beside it.
 */

import { bodyOf, type RawResponse } from '../../core/rawResponse';
import type { Processor } from '../../processors/processor';
import { boolOrNull, list, rec, textOrNull } from '../../processors/read';
import type { GetReleaseRecords, ReleaseRecord } from './mychart.types';
import type { ReleaseStandard, RequestedRecordsStandard } from './standardized.types';

export type { ReleaseStandard, RequestedRecordsStandard } from './standardized.types';

/**
 * Epic's own `ReleaseStatus` enum, as `epic.px.client.requested-records.js`
 * declares it — identical on all 171 instances read. The client only branches
 * on `Available`, `Revoked`, `Failed` and `FailedFileSize`; the rest are
 * carried here because a poll is exactly the caller that needs to tell
 * `Submitted` from `InProgress`.
 */
export const RELEASE_STATUS: Readonly<Record<string, string>> = {
  '1': 'Submitted',
  '2': 'Available',
  '3': 'Revoked',
  '4': 'Expired',
  '5': 'Failed',
  '6': 'FailedFileSize',
  '7': 'PendingProcessing',
  '8': 'InProgress',
  '9': 'Complete',
};

/**
 * Whether a release in this state has a file to fetch.
 *
 * **`isDownloadable` is not the test, however much its name suggests it.** On
 * a real Available release — status `2`, a `documentId`, an expiry a month
 * out, a package that does download — MyChart sends `isDownloadable: null`.
 * It is null on an InProgress release too, so it never distinguishes the two
 * and a gate requiring `=== true` refuses every real package there is.
 *
 * What does distinguish them is `documentId`: empty while Epic is building,
 * set once there is a file. The download URL needs it anyway, so a release
 * without one cannot even be asked for. `isDownloadable === false` is still
 * honoured — MyChart saying no outright is different from saying nothing.
 */
export function isAvailable(release: Pick<ReleaseStandard, 'documentId' | 'isDownloadable'>): boolean {
  return release.isDownloadable !== false && (release.documentId ?? '') !== '';
}

function releaseOf(value: unknown): ReleaseStandard {
  const r = rec<ReleaseRecord>(value);
  const status = textOrNull(r.status);
  return {
    releaseId: textOrNull(r.releaseId),
    documentId: textOrNull(r.documentId),
    packageName: textOrNull(r.packageName),
    title: textOrNull(r.title),
    description: textOrNull(r.description),
    type: textOrNull(r.type),
    status,
    statusName: status === null ? null : RELEASE_STATUS[status] ?? null,
    requestDate: textOrNull(r.requestDate),
    requester: textOrNull(r.requester),
    recipient: textOrNull(r.recipient),
    expireDateAndTime: textOrNull(r.expireDateAndTime),
    isEncrypted: boolOrNull(r.isEncrypted),
    password: textOrNull(r.password),
    isDownloadable: boolOrNull(r.isDownloadable),
  };
}

export const requestedRecordsProcessor: Processor<RequestedRecordsStandard> = {
  standard(raw: RawResponse): RequestedRecordsStandard {
    const body = rec<GetReleaseRecords>(bodyOf(raw, 'GetReleaseRecords'));
    return {
      pendingReleases: list(body.pendingReleases).map(releaseOf),
      currentReleases: list(body.currentReleases).map(releaseOf),
      pastReleases: list(body.pastReleases).map(releaseOf),
      isNotify: boolOrNull(body.isNotify),
      hideDownloadWarning: boolOrNull(body.hideDownloadWarning),
    };
  },
  /**
   * What a caller driving a poll needs: which package, what state it is in,
   * when it goes away, and the id `download_requested_record` takes. The
   * package password is not in here — it is a secret that only matters once
   * the file is in hand, and `json` mode carries it.
   */
  concise(standard) {
    const brief = (r: ReleaseStandard) => ({
      releaseId: r.releaseId,
      packageName: r.packageName,
      type: r.type,
      statusName: r.statusName,
      requestDate: r.requestDate,
      expireDateAndTime: r.expireDateAndTime,
      isDownloadable: r.isDownloadable,
      isEncrypted: r.isEncrypted,
    });
    return {
      pendingReleases: standard.pendingReleases.map(brief),
      currentReleases: standard.currentReleases.map(brief),
      pastReleases: standard.pastReleases.map(brief),
    };
  },
};

/** Every release in the envelope, pending first — the order the activity shows them in. */
export function allReleases(standard: RequestedRecordsStandard): ReleaseStandard[] {
  return [...standard.pendingReleases, ...standard.currentReleases, ...standard.pastReleases];
}
