// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Raw MyChart responses for the `requestedRecords` scraper.
 *
 * **Provenance is different from every other `mychart.types.ts` here.** These
 * field names come from Epic's own `epic.px.client.requested-records.js`
 * bundle, read on **9 live instances** where it was byte-identical in every
 * respect this file records — not from a captured response. No account in this
 * project has a record release on file, so no response has been observed.
 *
 * So the names are Epic's, and every one of them is a field Epic's own page
 * reads off the payload; what is unknown is each value's type and whether a
 * release that is not an EHI export carries the same set. Read a payload with
 * `rec<T>()` from `../../processors/read.ts` and let `text()` / `bool()` /
 * `list()` decide the values, exactly as elsewhere.
 *
 * Endpoints: /api/requested-records/getreleaserecords
 *
 * Replace this header with a capture the day one lands.
 */

/**
 * One row of the Requested Records activity: a release of the patient's
 * record, whether they asked for the whole thing (`type: 'EHI'`), asked for a
 * release of information (no `type`), or downloaded a visit record
 * (`type: 'VDT'`).
 */
export type ReleaseRecord = {
  releaseId?: string;
  /** The id the download link carries as `docId`. */
  documentId?: string;
  /** The file name the download link asks to be saved as. */
  packageName?: string;
  /** Epic's own heading; falls back to a per-type string when absent. */
  title?: string;
  description?: string;
  /** `'EHI'`, `'VDT'`, or absent for a release of information. */
  type?: string;
  /** One of the nine codes in {@link RELEASE_STATUS}, as a string. */
  status?: string;
  requestDate?: string;
  expireDateAndTime?: string;
  /** Whether the download link is offered. Epic requires `expireDateAndTime` too. */
  isDownloadable?: boolean;
  isEncrypted?: boolean;
  /** The password the package is encrypted with, shown to the patient. */
  password?: string;
  /** Who the release was sent to; absent/empty means the patient themself. */
  recipient?: string;
  requester?: string;
};

/** `/api/requested-records/getreleaserecords` */
export type GetReleaseRecords = {
  pendingReleases?: ReleaseRecord[];
  currentReleases?: ReleaseRecord[];
  pastReleases?: ReleaseRecord[];
  isNotify?: boolean;
  hideDownloadWarning?: boolean;
};
