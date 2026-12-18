// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

// A caller that stores envelopes fetches with `mode: 'envelope'` and renders later with
// `processEnvelope`; the two together must give exactly what `executeCapability` gives in each
// mode. `lookup_npi` is used because it needs no session, so the round trip is the real dispatch.

import { afterEach, describe, expect, it } from 'bun:test';

import { setTestTransport } from '../../../scrapers/http';
import type { RawResponse } from '../../../scrapers/myChart/core/rawResponse';
import { OUTPUT_MODES, type OutputMode } from '../../../scrapers/myChart/processors/processor';
import { executeCapability, processEnvelope, readOutputMode } from '../capabilities';
import npiFixture from '../../../scrapers/npi/__tests__/fixtures/npi-search-response.json';

const ARGS = { npi: '1234567893' };

function serve() {
  setTestTransport(() => Promise.resolve(new Response(JSON.stringify(npiFixture), { status: 200 })));
}

afterEach(() => setTestTransport(null));

describe("mode: 'envelope'", () => {
  it('returns the whole RawResponse, records and all, where raw unwraps it', async () => {
    serve();
    const envelope = (await executeCapability(null, 'lookup_npi', { ...ARGS, mode: 'envelope' })) as RawResponse;
    expect(envelope.requests).toHaveLength(1);
    expect(envelope.requests[0]).toMatchObject({ method: 'GET', status: 200, body: npiFixture });

    serve();
    expect(await executeCapability(null, 'lookup_npi', { ...ARGS, mode: 'raw' })).toEqual(npiFixture);
  });

  it('is accepted by readOutputMode alongside the render modes', () => {
    expect(readOutputMode({ mode: 'envelope' })).toBe('envelope');
    expect(() => readOutputMode({ mode: 'summary' })).toThrow(/raw, standard, concise, json, envelope/);
  });
});

describe('processEnvelope', () => {
  it('renders a stored envelope exactly as executeCapability renders a live one, in every mode', async () => {
    serve();
    const envelope = (await executeCapability(null, 'lookup_npi', { ...ARGS, mode: 'envelope' })) as RawResponse;
    const stored = JSON.parse(JSON.stringify(envelope)) as RawResponse;

    for (const mode of OUTPUT_MODES) {
      serve();
      expect(processEnvelope('lookup_npi', stored, mode)).toEqual(await executeCapability(null, 'lookup_npi', { ...ARGS, mode }));
    }
    serve();
    expect(processEnvelope('lookup_npi', stored)).toEqual(await executeCapability(null, 'lookup_npi', ARGS));
  });

  it('refuses an unknown id, a capability with no processor, and an unknown mode', () => {
    const empty: RawResponse = { requests: [] };
    expect(() => processEnvelope('get_horoscope', empty)).toThrow(/Unknown capability "get_horoscope"/);
    expect(() => processEnvelope('send_reply', empty)).toThrow(/"send_reply" has no processor/);
    expect(() => processEnvelope('lookup_npi', empty, 'envelope' as OutputMode)).toThrow(/Unknown mode "envelope"/);
  });
});
