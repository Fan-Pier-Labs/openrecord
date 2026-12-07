// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Response-shape skeletons for the Requested Records activity, applied with
 * `conformToShape` exactly like `realShapes.ts`.
 *
 * **They live here, not in `realShapes.ts`, because their provenance is
 * different and that file must not blur the two.** `realShapes.ts` is
 * generated from captured responses of real instances. No account this project
 * can reach has a record release on file, so no response from these endpoints
 * has ever been captured.
 *
 * What these record instead is the field set Epic's own client reads off each
 * payload, taken from `epic.px.client.requested-records.js` and
 * `epic.px.client.release-of-information.js` on **9 live instances**, where
 * both bundles agreed field for field. Every name here is one Epic's page
 * reads; what is not known is each value's type, and whether an instance ever
 * omits one.
 *
 * Two consequences the fake has to be honest about:
 *
 *   - **No status timeline is modelled.** The nine status codes are Epic's,
 *     but how long a real export sits at each, and in what order, has never
 *     been watched. A submitted request lands in `pendingReleases` as
 *     `Submitted` and stays there; nothing here promotes it. A test that needs
 *     a downloadable release uses the seeded one.
 *   - **`CreateROIRelease`'s own response body is unknown**, so the fake
 *     answers the minimum and the scraper deliberately reads none of it — it
 *     confirms the request by re-reading this activity instead.
 *
 * Replace this file with captures the day a release lands on a real account.
 */

/** One row of the activity: `/api/requested-records/getreleaserecords`. */
const releaseRecord = {
  releaseId: '',
  documentId: '',
  packageName: '',
  title: '',
  description: '',
  type: '',
  status: '',
  requestDate: '',
  expireDateAndTime: '',
  isDownloadable: false,
  isEncrypted: false,
  password: '',
  recipient: '',
  requester: '',
} as const;

/** `/api/requested-records/getreleaserecords` */
export const getReleaseRecords = {
  pendingReleases: [releaseRecord],
  currentReleases: [releaseRecord],
  pastReleases: [releaseRecord],
  isNotify: false,
  hideDownloadWarning: false,
} as const;

/**
 * `/api/release-of-information/getehielegaltext`
 *
 * One field, the only one the bundle reads: `onSuccess` dispatches
 * `addLegalText(e.legalText)` and nothing else touches the payload.
 */
export const getEhieLegalText = {
  legalText: '',
} as const;
