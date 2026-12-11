// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The PureWeb counterpart to `eunity/imagingDirectDownload.ts`'s
 * `downloadImagingStudyDirect` — same result shape, different viewer
 * protocol, reached by the capability layer only after the eUnity attempt
 * reports `unsupportedViewer.vendor === 'pureweb'`. See
 * [`README.md`](README.md) for the pipeline this runs.
 */

import type { MyChartRequest } from '../core/myChartRequest';
import { getImageViewerSamlUrl, followSamlChain, type FdiContext, type ImagingViewerHandoff } from '../eunity/imagingViewer';
import { unsupportedImagingViewer } from '../eunity/imagingViewerVendor';
import type { DirectDownloadResult, DirectDownloadedImage } from '../eunity/imagingDirectDownload';
import { fetchPureWebClientSettings } from './pureWebSession';
import { resolvePureWebStudy } from './pureWebResolveStudy';
import { downloadPureWebStudyZip } from './pureWebDownload';
import { parseDicomFile } from './dicomDataset';
import { decodePureWebDicomToJpeg } from './pureWebImageDecode';
import { logger } from '../../../shared/logger';

/**
 * Mint a fresh SAML URL for this order and run the whole PureWeb pipeline.
 *
 * Called with the same `fdiContext` an earlier eUnity attempt already spent
 * one SAML URL on — minting a second one is deliberate, not a workaround: a
 * SAML URL is single-use, so there is no handoff left over from that attempt
 * to reuse, and `GET /Extensibility/Redirection/FdiData` tolerates being
 * called more than once for the same order (verified on one live instance).
 */
export async function downloadImagingStudyPureWebFromFdi(
  mychartRequest: MyChartRequest,
  fdiContext: FdiContext,
  studyName: string,
): Promise<DirectDownloadResult> {
  const result: DirectDownloadResult = { studyName, images: [], errors: [] };

  const viewerSession = await getImageViewerSamlUrl(mychartRequest, fdiContext);
  if (!viewerSession?.samlUrl) {
    result.errors.push('Could not get a SAML URL from FdiData for the PureWeb retry');
    return result;
  }
  const handoff = await followSamlChain(mychartRequest, viewerSession.samlUrl);
  if (!handoff) {
    result.errors.push('Failed to follow the SAML chain to PureWeb');
    return result;
  }
  if (handoff.kind !== 'pureweb') {
    // The vendor changed between the first attempt and this one, or the
    // chain landed somewhere unsupported — either way, not an error in this
    // function's own logic.
    result.errors.push(`Expected a PureWeb handoff on retry, got ${handoff.kind}`);
    return result;
  }

  return downloadImagingStudyPureWeb(handoff, studyName);
}

async function downloadImagingStudyPureWeb(
  handoff: Extract<ImagingViewerHandoff, { kind: 'pureweb' }>,
  studyName: string,
): Promise<DirectDownloadResult> {
  const result: DirectDownloadResult = { studyName, images: [], errors: [] };
  const { viewerOrigin, cookieJar } = handoff;

  try {
    const settings = await fetchPureWebClientSettings(viewerOrigin, cookieJar);
    if (!settings.downloadZippedStudy.isCurrentUserPermitted) {
      const viewer = unsupportedImagingViewer('pureweb', viewerOrigin);
      result.unsupportedViewer = {
        ...viewer,
        message: `This organization's Fujifilm PureWeb viewer (${viewerOrigin}) has zipped-study downloads turned off for this account. Open the study in MyChart's own image viewer instead; retrying the download will not help.`,
      };
      result.errors.push(result.unsupportedViewer.message);
      return result;
    }

    const resolved = await resolvePureWebStudy(viewerOrigin, cookieJar);
    if (!resolved) {
      result.errors.push('PureWeb did not resolve the accession number to a study (no response from the search WebSocket, or an empty result list)');
      return result;
    }

    const entries = await downloadPureWebStudyZip(viewerOrigin, cookieJar, resolved.studyInstanceUID, resolved.dicomRepository);
    if (entries.length === 0) {
      result.errors.push('downloadStudy answered an empty ZIP');
      return result;
    }

    for (const entry of entries) {
      try {
        const dicom = parseDicomFile(entry.data);
        const jpeg = decodePureWebDicomToJpeg(dicom);
        const image: DirectDownloadedImage = {
          filePath: '',
          sizeBytes: entry.data.length,
          seriesUID: entry.name,
          instanceUID: entry.name,
          seriesDescription: studyName,
          accessionNumber: '',
          format: 'DICOM_JPEG_LOSSLESS',
          jpegData: Buffer.from(jpeg.buffer),
        };
        result.images.push(image);
      } catch (err) {
        result.errors.push(`${entry.name}: ${(err as Error).message}`);
      }
    }

    if (result.images.length === 0 && result.errors.length === 0) {
      result.errors.push(`No decodable images: all ${entries.length} ZIP entries failed to parse or decode.`);
    }
  } catch (err) {
    logger.debug('PureWeb download failed:', err);
    result.errors.push(`Fatal: ${(err as Error).message}`);
  }

  return result;
}
