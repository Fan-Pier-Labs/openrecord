// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * What the `requestedRecords` capabilities return. MyChart's own shapes are in
 * `./mychart.types.ts`.
 */

export interface ReleaseStandard {
  releaseId: string | null;
  documentId: string | null;
  packageName: string | null;
  title: string | null;
  description: string | null;
  /** `EHI`, `VDT`, or empty for an ROI release. */
  type: string | null;
  /** MyChart's own status digit. */
  status: string | null;
  /** Derived: what that digit means (`Submitted`, `Available`, …), or null. */
  statusName: string | null;
  requestDate: string | null;
  requester: string | null;
  recipient: string | null;
  expireDateAndTime: string | null;
  isEncrypted: boolean | null;
  /** The package password MyChart generated. Kept out of `concise`. */
  password: string | null;
  isDownloadable: boolean | null;
}

export interface RequestedRecordsStandard {
  /** Still being prepared — Epic has not released a file yet. */
  pendingReleases: ReleaseStandard[];
  /** Released and still available to download. */
  currentReleases: ReleaseStandard[];
  /** Expired, revoked or failed. */
  pastReleases: ReleaseStandard[];
  /**
   * The activity's own notify flag, `true` on every instance read so far.
   * Filing a request does email the patient that one was made — observed on a
   * real account — but whether this field is what governs that, or merely
   * reports it, has not been established. Do not treat `false` as permission
   * to submit quietly.
   */
  isNotify: boolean | null;
  hideDownloadWarning: boolean | null;
}
