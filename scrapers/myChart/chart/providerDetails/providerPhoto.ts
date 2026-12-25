// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { DetailedError } from '../../../../shared/detailedError';
import type { FilePayload } from '../../core/filePayload';
import { makeAuthenticatedRequest } from '../../core/makeAuthenticatedRequest';
import type { MyChartRequest } from '../../core/myChartRequest';
import { safeFileName } from '../../core/safeFileName';

/** A headshot is kilobytes; anything bigger is not one. */
export const PHOTO_MAX_BYTES = 512 * 1024;

/**
 * A provider's headshot, from the `photoUrl` get_provider_details returns.
 *
 * The image is served only to a signed-in session, so it goes through the
 * session like any chart read. The URL must be on the MyChart host itself:
 * the caller hands it in, and an arbitrary URL would carry the session's
 * cookies to another site.
 */
export async function fetchProviderPhoto(mychartRequest: MyChartRequest, photoUrl: string): Promise<FilePayload> {
  const origin = `${mychartRequest.protocol}://${mychartRequest.hostname}`;
  let url: URL;
  try {
    url = new URL(photoUrl, `${origin}/`);
  } catch {
    throw new Error('photo_url is not a URL. Pass the `photoUrl` from get_provider_details verbatim.');
  }
  if (url.origin !== new URL(origin).origin) {
    throw new Error('photo_url must be a path on this MyChart instance. Pass the `photoUrl` from get_provider_details verbatim.');
  }

  const response = await makeAuthenticatedRequest(mychartRequest, { url: url.href });
  const mimeType = (response.headers.get('content-type') ?? '').split(';')[0]!.trim().toLowerCase();
  if (!response.ok || !mimeType.startsWith('image/')) {
    throw new DetailedError(
      `MyChart answered the provider photo with HTTP ${response.status} (${mimeType || 'no content type'}), not an image.`,
      `MyChart answered ${url.pathname} with HTTP ${response.status} (${mimeType || 'no content type'}), not an image.`,
    );
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength === 0 || bytes.byteLength > PHOTO_MAX_BYTES) {
    throw new Error(`MyChart answered the provider photo with ${bytes.byteLength} bytes, which is not a headshot.`);
  }
  const name = decodeURIComponent(url.pathname.split('/').pop() ?? '');
  // mychart.tgh.org serves headshots from /Image/LoadPublicWithToken, a name with no extension to open it by.
  return { fileName: safeFileName(/\.\w+$/.test(name) ? name : '', `provider-photo.${mimeType.slice('image/'.length) || 'jpg'}`), mimeType, bytes };
}
