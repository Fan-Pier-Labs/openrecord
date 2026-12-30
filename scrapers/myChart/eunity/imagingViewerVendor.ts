// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Which image viewer an organization put behind MyChart's imaging handoff.
 *
 * Everything else in this folder speaks exactly one vendor's protocol —
 * **eUnity** (Client Outlook, now Hyland): AMF3 over `AmfServicesServlet` plus
 * CLO pixel data from `CustomImageServlet`. An organization running any other
 * viewer behind the same MyChart imaging page will not answer any of it.
 *
 * A consumer has to tell those two cases apart, because they call for opposite
 * handling: an unsupported viewer is terminal, and the fallback is to hand the
 * user the (short-lived) viewer link so they can open the images themselves; a
 * failed attempt is worth retrying. That is all this module is for.
 *
 * **The signal does not depend on recognising the vendor.** Anything that is
 * not eUnity is unsupported, named or not; the fingerprints below only put a
 * name on it for the message a user reads.
 *
 * Provenance, because this is exactly the kind of thing that gets guessed:
 * - The eUnity markers are observed on live instances and in fake-mychart,
 *   whose shapes come from live captures.
 * - The NilRead marker is **not** verified against a live instance — no
 *   account at a NilRead organization has been exercised. It comes from public
 *   material only. Treat a `nilread` answer as a best-effort label on an
 *   unsupported viewer, never as a claim about its protocol. See the
 *   "Other viewers" section of this folder's README.
 * - The PureWeb marker is from a live instance: the handoff went through
 *   `fujimobility.<org>.org/pureweb/launch` and ended on that host's
 *   `/viewer/`. Only the URL is observed; the body marker is a best guess.
 */

/** A viewer vendor we can put a name to. `unknown` is still unsupported. */
export type ImagingViewerVendor = 'eunity' | 'nilread' | 'pureweb' | 'unknown';

/** The one vendor the direct-download pipeline speaks. */
export const SUPPORTED_IMAGING_VIEWER_VENDOR: ImagingViewerVendor = 'eunity';

/**
 * eUnity serves its viewer from `/e/viewer` or `/eUnity/viewer`. The SAML
 * chain uses this to know it has arrived, so it is the one copy of the test.
 */
export function isEunityViewerUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return lower.includes('/e/viewer') || lower.includes('/eunity/viewer');
}

/**
 * Name the viewer at the end of the imaging handoff.
 *
 * `unknown` means "not eUnity and not fingerprinted", which is still
 * unsupported — see {@link unsupportedImagingViewer}.
 */
export function detectImagingViewerVendor(viewerUrl: string, viewerBody?: string): ImagingViewerVendor {
  if (isEunityViewerUrl(viewerUrl)) return 'eunity';

  const haystack = `${viewerUrl}\n${viewerBody ?? ''}`.toLowerCase();
  // Both the host (nilread.<org>.org) and the page title carry the product
  // name; nothing else we fingerprint uses the word.
  if (haystack.includes('nilread')) return 'nilread';
  // The chain ends on `<host>/viewer/`, past the `/pureweb/launch` hop, so the
  // final URL only carries the Fujifilm host name.
  if (haystack.includes('pureweb') || haystack.includes('fujimobility')) return 'pureweb';
  // eUnity reached by a path we don't know about yet — the viewer page itself
  // is unmistakable, and calling it unknown would be worse than useless. A
  // page that draws its series as `wado/?…seriesUID=…&objectUID=…` is the
  // viewer's Xero theme, even when it names no vendor in its HTML.
  if (
    haystack.includes('clientoutlook') ||
    haystack.includes('eunity') ||
    /wado\/\?[^"'\s]*seriesuid/i.test(haystack)
  ) {
    return 'eunity';
  }

  return 'unknown';
}

/** How to name a vendor to a person. */
export function describeImagingViewerVendor(vendor: ImagingViewerVendor): string {
  switch (vendor) {
    case 'eunity': return 'eUnity';
    case 'nilread': return 'NilRead';
    case 'pureweb': return 'Fujifilm PureWeb';
    case 'unknown': return 'an unrecognized image viewer';
  }
}

/**
 * The organization's viewer is not one this library can download from.
 *
 * **Terminal.** Retrying will not change which viewer the organization runs.
 * The fallback is to send the user to the viewer themselves: MyChart's own
 * imaging page still links it, and `getImageViewerSamlUrl` mints a fresh
 * single-use SAML URL that opens it in a browser.
 */
export interface UnsupportedImagingViewer {
  /** The vendor we could name, or `'unknown'` when nothing fingerprinted. */
  vendor: Exclude<ImagingViewerVendor, 'eunity'>;
  /**
   * Origin only — the host serving the images. The full viewer URL is a
   * credential (single-use `CLOAccessKeyID`-style token) and can carry an
   * accession number and MRN, so it never goes in a field that reaches a log.
   */
  viewerOrigin: string;
  /** Safe to show a user: no chart data, no token. */
  message: string;
}

/** Origin of a URL, or the empty string when it will not parse. */
function originOf(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return '';
  }
}

/** Build the {@link UnsupportedImagingViewer} for a viewer we reached but cannot read. */
export function unsupportedImagingViewer(
  vendor: Exclude<ImagingViewerVendor, 'eunity'>,
  viewerUrl: string,
): UnsupportedImagingViewer {
  const viewerOrigin = originOf(viewerUrl);
  const where = viewerOrigin ? ` (${viewerOrigin})` : '';
  return {
    vendor,
    viewerOrigin,
    message:
      `This organization serves imaging through ${describeImagingViewerVendor(vendor)}${where}, ` +
      'which this library cannot download from — only eUnity is supported. ' +
      'Open the study in MyChart\'s own image viewer instead; retrying the download will not help.',
  };
}
