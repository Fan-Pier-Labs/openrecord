// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Requested-records processor. Field decisions: `README.md` in this folder.
 *
 * Nothing is dropped from the standard object: a release has few fields and
 * each one answers a question a patient asks — is it ready, when does it
 * expire, what is the password. `concise` drops the two opaque ids and the
 * identity fields.
 */

import { bodyOf, type RawResponse } from '../../core/rawResponse';
import type { Processor } from '../../processors/processor';
import { bool, boolOrNull, list, rec, text, textOrNull } from '../../processors/read';
import type { GetReleaseRecords, ReleaseRecord } from './mychart.types';
import type { ReleaseRecordStandard, RequestedRecordsStandard } from './standardized.types';

export type { ReleaseRecordStandard, RequestedRecordsStandard } from './standardized.types';

/**
 * Epic's own release-status enum, verbatim from
 * `epic.px.client.requested-records.js` — byte-identical on all 9 instances
 * read. The payload carries the code as a string, so these are strings.
 */
export const RELEASE_STATUS: Readonly<Record<string, string>> = {
  '1': 'Submitted',
  '2': 'Available',
  '3': 'Revoked',
  '4': 'Expired',
  '5': 'Failed',
  '6': 'Failed — the package was too large',
  '7': 'Pending processing',
  '8': 'In progress',
  '9': 'Complete',
};

/** The word Epic's page shows for a status code, or null for one it has no name for. */
export function statusDescription(status: string | null): string | null {
  return status === null ? null : RELEASE_STATUS[status] ?? null;
}

function standardRelease(value: unknown): ReleaseRecordStandard {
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
    requestDate: textOrNull(r.requestDate),
    expireDateAndTime: textOrNull(r.expireDateAndTime),
    isDownloadable: boolOrNull(r.isDownloadable),
    isEncrypted: boolOrNull(r.isEncrypted),
    password: textOrNull(r.password),
    recipient: textOrNull(r.recipient),
    requester: textOrNull(r.requester),
    statusDescription: statusDescription(status),
    isEhiExport: text(r.type) === 'EHI',
    // Both halves of Epic's own gate, not just the flag: its row renders the
    // download link only when `isDownloadable` AND an `expireDateAndTime` are
    // there.
    canDownload: bool(r.isDownloadable) && text(r.expireDateAndTime) !== '',
  };
}

function conciseRelease(r: ReleaseRecordStandard) {
  return {
    releaseId: r.releaseId,
    title: r.title,
    type: r.type,
    statusDescription: r.statusDescription,
    requestDate: r.requestDate,
    expireDateAndTime: r.expireDateAndTime,
    canDownload: r.canDownload,
    password: r.password,
  };
}

/**
 * The standard object from one `GetReleaseRecords` body.
 *
 * Separate from the processor because the EHI request flow reads this activity
 * twice on one collector — before and after submitting — and `bodyOf` only
 * ever finds the first of the two.
 */
export function standardFromBody(body: unknown): RequestedRecordsStandard {
  const payload = rec<GetReleaseRecords>(body);
  return {
    pendingReleases: list(payload.pendingReleases).map(standardRelease),
    currentReleases: list(payload.currentReleases).map(standardRelease),
    pastReleases: list(payload.pastReleases).map(standardRelease),
    isNotify: boolOrNull(payload.isNotify),
    hideDownloadWarning: boolOrNull(payload.hideDownloadWarning),
  };
}

export const requestedRecordsProcessor: Processor<RequestedRecordsStandard> = {
  standard(raw: RawResponse): RequestedRecordsStandard {
    return standardFromBody(bodyOf(raw, 'GetReleaseRecords'));
  },
  concise(standard) {
    return {
      pendingReleases: standard.pendingReleases.map(conciseRelease),
      currentReleases: standard.currentReleases.map(conciseRelease),
      pastReleases: standard.pastReleases.map(conciseRelease),
    };
  },
};

/** Every release in the envelope, whichever list it was in. */
export function allReleases(standard: RequestedRecordsStandard): ReleaseRecordStandard[] {
  return [...standard.pendingReleases, ...standard.currentReleases, ...standard.pastReleases];
}

/** Every release in one `GetReleaseRecords` body, whichever list it was in. */
export function releasesFrom(body: unknown): ReleaseRecordStandard[] {
  return allReleases(standardFromBody(body));
}
