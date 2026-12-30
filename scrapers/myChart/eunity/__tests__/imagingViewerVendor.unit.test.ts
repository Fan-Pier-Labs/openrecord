// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Telling "this organization's viewer is not eUnity" from "this attempt failed".
 *
 * The two call for opposite handling — hand the user the viewer link, versus
 * retry — so the distinction is a contract, not an implementation detail, and
 * it is asserted here at every layer a consumer can see it: the detector, the
 * SAML handoff, and `downloadImagingStudyDirect`'s result.
 */

import { describe, it, expect, afterEach } from 'bun:test';
import {
  SUPPORTED_IMAGING_VIEWER_VENDOR,
  describeImagingViewerVendor,
  detectImagingViewerVendor,
  isEunityViewerUrl,
  unsupportedImagingViewer,
} from '../imagingViewerVendor';
import { followSamlChain } from '../imagingViewer';
import { downloadImagingStudyDirect } from '../imagingDirectDownload';
import { MyChartRequest } from '../../core/myChartRequest';
import { setTestTransport } from '../../../http';

const MYCHART = 'https://mychart.example.org';
const STS = 'https://sts.example.org/saml/token';
const EUNITY_VIEWER = 'https://images.example.org/e/viewer?CLOAccessKeyID=secret-token&arg=encrypted';
const NILREAD_VIEWER = 'https://nilread.example.org/Read/#/study?token=secret-token';

afterEach(() => setTestTransport(null));

const html = (body: string) =>
  new Response(body, { status: 200, headers: { 'Content-Type': 'text/html' } });
const redirect = (to: string) => new Response('', { status: 302, headers: { Location: to } });

describe('detectImagingViewerVendor', () => {
  it('names eUnity from either of its viewer paths', () => {
    expect(detectImagingViewerVendor('https://images.example.org/e/viewer?arg=x')).toBe('eunity');
    expect(detectImagingViewerVendor('https://images.example.org/eUnity/viewer/?accession=1')).toBe('eunity');
    expect(isEunityViewerUrl('https://images.example.org/E/Viewer')).toBe(true);
  });

  it('names NilRead from the host or the page', () => {
    expect(detectImagingViewerVendor(NILREAD_VIEWER)).toBe('nilread');
    expect(detectImagingViewerVendor('https://imaging.example.org/Read/', '<title>NilRead</title>')).toBe('nilread');
  });

  it('names Fujifilm PureWeb from the host the chain ends on, or the page', () => {
    expect(detectImagingViewerVendor('https://fujimobility.example.org/viewer/')).toBe('pureweb');
    expect(detectImagingViewerVendor('https://imaging.example.org/pureweb/launch?action=view')).toBe('pureweb');
    expect(detectImagingViewerVendor('https://imaging.example.org/viewer/', '<script src="pureweb.js"></script>')).toBe('pureweb');
    expect(unsupportedImagingViewer('pureweb', 'https://fujimobility.example.org/viewer/').message)
      .toContain('Fujifilm PureWeb (https://fujimobility.example.org)');
  });

  it('answers unknown for a viewer it cannot fingerprint — still not eUnity', () => {
    const vendor = detectImagingViewerVendor('https://vuemotion.example.org/VueMotion/app', '<html>Vue Motion</html>');
    expect(vendor).toBe('unknown');
    expect(vendor).not.toBe(SUPPORTED_IMAGING_VIEWER_VENDOR);
  });

  it('still recognizes eUnity served from an unfamiliar path', () => {
    expect(detectImagingViewerVendor('https://img.example.org/viewer', '<html>eUnity by Client Outlook</html>')).toBe('eunity');
  });

  it('recognizes eUnity from its wado series markup', () => {
    expect(
      detectImagingViewerVendor(
        'https://img.example.org/?token=x',
        '<img src="wado/?requestType=XERO&seriesUID=1&objectUID=2">',
      ),
    ).toBe('eunity');
  });

  it('describes every vendor', () => {
    expect(describeImagingViewerVendor('eunity')).toBe('eUnity');
    expect(describeImagingViewerVendor('nilread')).toBe('NilRead');
    expect(describeImagingViewerVendor('pureweb')).toBe('Fujifilm PureWeb');
    expect(describeImagingViewerVendor('unknown')).toContain('unrecognized');
  });
});

describe('unsupportedImagingViewer', () => {
  it('keeps the viewer URL’s token and query out of what callers log', () => {
    const viewer = unsupportedImagingViewer('nilread', NILREAD_VIEWER);
    expect(viewer.viewerOrigin).toBe('https://nilread.example.org');
    expect(viewer.message).toContain('NilRead');
    expect(viewer.message).not.toContain('secret-token');
    expect(JSON.stringify(viewer)).not.toContain('secret-token');
  });

  it('tells the caller not to retry', () => {
    expect(unsupportedImagingViewer('unknown', 'not a url').message).toContain('will not help');
  });
});

/**
 * Serve a SAML chain that ends wherever `finalUrl` points, plus the MyChart
 * hops `downloadImagingStudyDirect` makes to mint the chain in the first place.
 * `stsStatus` is how a broken chain is simulated.
 */
function fakeImagingHandoff(opts: { finalUrl: string; finalBody?: string; stsStatus?: number }) {
  setTestTransport(async (url) => {
    if (url.startsWith(`${MYCHART}/Home/CSRFToken`)) {
      return new Response(JSON.stringify({ Token: 'csrf-token-value' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url.startsWith(`${MYCHART}/Extensibility/Redirection/FdiData`)) {
      return new Response(JSON.stringify({ url: STS }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url === STS) {
      if (opts.stsStatus) return new Response('upstream is unwell', { status: opts.stsStatus });
      return redirect(opts.finalUrl);
    }
    if (url === opts.finalUrl) return html(opts.finalBody ?? '<html>viewer</html>');
    return new Response('', { status: 404 });
  });
}

describe('followSamlChain outcomes', () => {
  const request = () => new MyChartRequest('mychart.example.org');

  it('reports a completed chain that landed on another vendor as unsupported', async () => {
    fakeImagingHandoff({ finalUrl: NILREAD_VIEWER, finalBody: '<html><title>NilRead</title></html>' });
    const handoff = await followSamlChain(request(), STS);
    expect(handoff?.kind).toBe('unsupported');
    expect(handoff?.kind === 'unsupported' && handoff.viewer.vendor).toBe('nilread');
  });

  it('reports an unfingerprintable viewer as unsupported too, named unknown', async () => {
    fakeImagingHandoff({ finalUrl: 'https://pacs.example.org/portal/app', finalBody: '<html>some viewer</html>' });
    const handoff = await followSamlChain(request(), STS);
    expect(handoff?.kind).toBe('unsupported');
    expect(handoff?.kind === 'unsupported' && handoff.viewer.vendor).toBe('unknown');
  });

  it('reports a chain that never completed as null, not as unsupported', async () => {
    fakeImagingHandoff({ finalUrl: EUNITY_VIEWER, stsStatus: 503 });
    expect(await followSamlChain(request(), STS)).toBeNull();
  });

  it('reports eUnity as eUnity', async () => {
    fakeImagingHandoff({ finalUrl: EUNITY_VIEWER, finalBody: '<html>"accessionNumber":"A1"</html>' });
    const handoff = await followSamlChain(request(), STS);
    expect(handoff?.kind).toBe('eunity');
  });

  it('follows a 308 redirect to the eUnity viewer', async () => {
    setTestTransport(async (url) => {
      if (url === STS) {
        return new Response('', { status: 308, headers: { Location: EUNITY_VIEWER } });
      }
      if (url === EUNITY_VIEWER) {
        return html('<html>"accessionNumber":"A1"</html>');
      }
      return new Response('', { status: 404 });
    });
    const handoff = await followSamlChain(request(), STS);
    expect(handoff?.kind).toBe('eunity');
  });

  it('reports an eUnity page on an unfamiliar path as eUnity', async () => {
    fakeImagingHandoff({
      finalUrl: 'https://img.example.org/viewer?theme=eprHLink&initial=0',
      finalBody: '<html><title>eUnity by Client Outlook</title></html>',
    });
    const handoff = await followSamlChain(request(), STS);
    expect(handoff?.kind).toBe('eunity');
  });
});

describe('downloadImagingStudyDirect on an unsupported viewer', () => {
  const fdiContext = { fdi: 'WP-FDI-TOKEN', ord: 'ORD-1' };

  it('sets unsupportedViewer, and says so in errors as well', async () => {
    fakeImagingHandoff({ finalUrl: NILREAD_VIEWER, finalBody: '<html><title>NilRead</title></html>' });
    const result = await downloadImagingStudyDirect(
      new MyChartRequest('mychart.example.org'),
      fdiContext,
      'Imaging study',
      '',
      { skipFileWrite: true },
    );

    expect(result.unsupportedViewer).toBeDefined();
    expect(result.unsupportedViewer!.vendor).toBe('nilread');
    expect(result.unsupportedViewer!.viewerOrigin).toBe('https://nilread.example.org');
    expect(result.images).toHaveLength(0);
    // A caller that only reads `errors` still gets the explanation.
    expect(result.errors.join(' ')).toContain('NilRead');
    // And never the single-use token out of the viewer URL.
    expect(JSON.stringify(result)).not.toContain('secret-token');
  });

  it('leaves unsupportedViewer unset when the chain merely failed', async () => {
    fakeImagingHandoff({ finalUrl: EUNITY_VIEWER, stsStatus: 503 });
    const result = await downloadImagingStudyDirect(
      new MyChartRequest('mychart.example.org'),
      fdiContext,
      'Imaging study',
      '',
      { skipFileWrite: true },
    );

    expect(result.unsupportedViewer).toBeUndefined();
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
