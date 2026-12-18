// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import * as crypto from 'node:crypto';
import type * as tough from 'tough-cookie';
import { scraperFetch } from '../../http';
import { readZipEntries, type ZipEntry } from './pureWebZip';

/**
 * `GET /pureweb/data/downloadStudy` — the resolved study as a ZIP of DICOM
 * files. Verified on one live instance: a two-series study answered a
 * `application/zip` body whose entries (`series<N>/instance1.dcm`) each carry
 * a standard 128-byte DICOM preamble and `DICM` magic — real DICOM, not
 * rendered images. `requestID` is a client-minted UUID; the server doesn't
 * appear to validate it against anything, but the viewer always sends one and
 * there's a matching `cancelDownloadStudy` that takes it, so a request worth
 * being able to cancel gets an ID worth tracking even though nothing here
 * calls cancel today.
 */
export async function downloadPureWebStudyZip(
  viewerOrigin: string,
  jar: tough.CookieJar,
  studyInstanceUID: string,
  dicomRepository: string,
): Promise<ZipEntry[]> {
  const requestID = crypto.randomUUID();
  const url =
    `${viewerOrigin}/pureweb/data/downloadStudy` +
    `?StudyInstanceUID=${encodeURIComponent(studyInstanceUID)}` +
    `&DicomRepository=${encodeURIComponent(dicomRepository)}` +
    `&requestID=${requestID}`;

  const res = await scraperFetch(url, {}, { cookieJar: jar });
  if (!res.ok) throw new Error(`GET /pureweb/data/downloadStudy answered ${res.status}`);

  const buf = Buffer.from(await res.arrayBuffer());
  return readZipEntries(buf);
}
