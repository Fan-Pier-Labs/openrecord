// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Raw MyChart responses for the `requestedRecords` scraper.
 *
 * **Derived from Epic's shipped client, not from a capture.** No capture
 * archive holds a `GetReleaseRecords` response, so these field names are the
 * ones `epic.px.client.requested-records.js` destructures off the payload,
 * read on 171 real instances (see this folder's README). That buys the field
 * names and nothing about the values, so every field is optional and read
 * through `rec<T>()`.
 *
 * Endpoints: /api/requested-records/getreleaserecords
 */

/** One release, in whichever of the three lists it sits. */
export type ReleaseRecord = {
  releaseId?: string;
  /** The document behind the package — `docId` in the download link. */
  documentId?: string;
  /** The file name the download link asks to be saved as. */
  packageName?: string;
  title?: string;
  description?: string;
  /** `'EHI'` for an EHI export, `'VDT'` for a "download my record" package, `''` for an ROI release. */
  type?: string;
  /** A string digit; `RELEASE_STATUS` names them. */
  status?: string;
  requestDate?: string;
  requester?: string;
  recipient?: string;
  expireDateAndTime?: string;
  isEncrypted?: boolean;
  /** The package password, when MyChart encrypted it. */
  password?: string;
  isDownloadable?: boolean;
};

/** `/api/requested-records/getreleaserecords` */
export type GetReleaseRecords = {
  pendingReleases?: ReleaseRecord[];
  currentReleases?: ReleaseRecord[];
  pastReleases?: ReleaseRecord[];
  isNotify?: boolean;
  hideDownloadWarning?: boolean;
};
