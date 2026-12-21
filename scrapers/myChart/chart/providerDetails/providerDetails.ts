// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { providerDetailsProcessor, type ProviderDetailsStandard } from './providerDetails.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { ProviderDetailsStandard } from './providerDetails.processor';
export { providerDetailsProcessor } from './providerDetails.processor';

/**
 * One provider's bio — the request MyChart's own "provider details" page makes.
 * Endpoint, token and research: this folder's README.
 */
export async function fetchProviderDetailsRaw(mychartRequest: MyChartRequest, providerId: string): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  // The care team page's token is the one this call was verified with on live
  // instances; the React details page has not been checked as a token source.
  const token = await collector.pageToken('/Clinical/CareTeam');
  await collector.postJson('/api/Providers/GetProviderBioPrivate', token, { id: providerId });
  return collector.toRaw();
}

/** What `fetchProviderDetailsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processProviderDetails = processorFor(providerDetailsProcessor, 'fetchProviderDetailsRaw');

/** `fetchProviderDetailsRaw`, then `processProviderDetails` in `mode` (default `json`). */
export async function getProviderDetails<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, providerId: string, { mode }: ModeOption<M> = {}): Promise<ModeOutput<ProviderDetailsStandard, M>> {
  return processProviderDetails(await fetchProviderDetailsRaw(mychartRequest, providerId), mode);
}
