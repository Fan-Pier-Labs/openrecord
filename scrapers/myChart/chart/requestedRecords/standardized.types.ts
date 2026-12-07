// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * What the `requestedRecords` capabilities return. MyChart's own shapes are in
 * `./mychart.types.ts`.
 */

export interface ReleaseRecordStandard {
  releaseId: string | null;
  /** What `download_requested_record` sends as `docId`. */
  documentId: string | null;
  packageName: string | null;
  title: string | null;
  description: string | null;
  /** MyChart's own value: `'EHI'`, `'VDT'`, or null/empty for an ROI release. */
  type: string | null;
  /** MyChart's own code, `'1'`–`'9'`. {@link statusDescription} names it. */
  status: string | null;
  requestDate: string | null;
  expireDateAndTime: string | null;
  isDownloadable: boolean | null;
  isEncrypted: boolean | null;
  password: string | null;
  recipient: string | null;
  requester: string | null;
  /** Derived: {@link status} as the word Epic's own page shows for it. */
  statusDescription: string | null;
  /** Derived: `type === 'EHI'` — this release is a whole-record EHI export. */
  isEhiExport: boolean;
  /**
   * Derived: whether `download_requested_record` would get a file for this
   * release — Epic offers the download link on `isDownloadable` *and* an
   * `expireDateAndTime`, and nowhere else.
   */
  canDownload: boolean;
}

export interface RequestedRecordsStandard {
  /** Requested, not yet finished. */
  pendingReleases: ReleaseRecordStandard[];
  /** Finished and still within their expiry window. */
  currentReleases: ReleaseRecordStandard[];
  /** Expired, revoked or otherwise done with. */
  pastReleases: ReleaseRecordStandard[];
  isNotify: boolean | null;
  hideDownloadWarning: boolean | null;
}
