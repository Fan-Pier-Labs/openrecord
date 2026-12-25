// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { referralsProcessor, type ReferralsStandard } from './referrals.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { ReferralsStandard, ReferralStandard } from './referrals.processor';
export { referralsProcessor } from './referrals.processor';

/** `GET /app/referrals` for the token, then `POST /api/referrals/listReferrals`. */
export async function fetchReferralsRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/app/referrals');
  await collector.postJson('/api/referrals/listReferrals', token, {});
  return collector.toRaw();
}

/** What `fetchReferralsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processReferrals = processorFor(referralsProcessor, 'fetchReferralsRaw');

/** `fetchReferralsRaw`, then `processReferrals` in `mode` (default `json`). */
export async function getReferrals<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<ReferralsStandard, M>> {
  return processReferrals(await fetchReferralsRaw(mychartRequest), mode);
}
