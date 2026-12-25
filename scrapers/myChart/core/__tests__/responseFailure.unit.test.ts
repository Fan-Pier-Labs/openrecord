// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The classification `describeResponseFailure` already did, now that it says
 * which kind it found. A 500 and a WAF block page want different words to the
 * person and different handling by a caller; both used to arrive as prose.
 */
import { describe, expect, it } from 'bun:test';
import { describeResponseFailure, MyChartResponseError } from '../rawResponse';

/** `Response.url` is read-only and empty unless the transport reports it. */
function at(url: string, init: ResponseInit, body = ''): Response {
  const response = new Response(body, init);
  Object.defineProperty(response, 'url', { value: url });
  return response;
}

const html = { 'content-type': 'text/html' };

describe('describeResponseFailure', () => {
  it('reports a non-2xx as an HTTP error', () => {
    const failure = describeResponseFailure(at('https://h/api/x', { status: 500, headers: html }), '', {});
    expect(failure?.code).toBe('MYCHART_HTTP_ERROR');
    expect(failure?.reason).toContain('HTTP 500');
  });

  it("reports Epic's own error page, which answers 200", () => {
    const failure = describeResponseFailure(at('https://h/MyChart/Home/Error?code=14', { status: 200, headers: html }), '<html></html>', {});
    expect(failure?.code).toBe('MYCHART_ERROR_PAGE');
  });

  it('reports a redirect the caller asked to see only when it points at the error page', () => {
    const toError = at('https://h/api/x', { status: 302, headers: { Location: '/MyChart/Home/FiveHundred' } });
    expect(describeResponseFailure(toError, '', { followRedirects: false })?.code).toBe('MYCHART_ERROR_PAGE');

    const elsewhere = at('https://h/api/x', { status: 302, headers: { Location: '/MyChart/Clinical/Allergies' } });
    expect(describeResponseFailure(elsewhere, '', { followRedirects: false })).toBeNull();
  });

  it('reports a WAF block page separately from MyChart answering at all', () => {
    const blocked = at('https://h/api/x', { status: 200, headers: html });
    const failure = describeResponseFailure(blocked, '<html><body>The requested URL was rejected</body></html>', {});
    expect(failure?.code).toBe('MYCHART_WAF_BLOCKED');
  });

  it('is null for the data', () => {
    expect(describeResponseFailure(at('https://h/api/x', { status: 200 }), '{"ok":true}', {})).toBeNull();
  });
});

describe('MyChartResponseError', () => {
  const record = { path: '/api/clinical/getallergies', method: 'POST' as const, status: 500, contentType: 'text/html', body: '' };

  it('carries the code, the status and the path — all of which are safe to log', () => {
    const err = new MyChartResponseError(record, { code: 'MYCHART_HTTP_ERROR', reason: 'HTTP 500' }, 'MyChart - Oops!');
    expect(err.code).toBe('MYCHART_HTTP_ERROR');
    expect(err.status).toBe(500);
    expect(err.path).toBe('/api/clinical/getallergies');
    // What the page said stays out of the message error reporting reads.
    expect(err.message).not.toContain('Oops');
    expect(err.detailedMessage).toContain('Oops');
  });
});
