// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { activityFeedProcessor, type ActivityFeedStandard } from './activityFeed.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { ActivityFeedStandard, FeedViewModelStandard, FeedItemStandard } from './activityFeed.processor';
export { activityFeedProcessor } from './activityFeed.processor';

/** `GET /app/home` for the token, then `POST /api/item-feed/FetchItemFeed` `{ maxItems: 50, offset: 0 }`. */
export async function fetchActivityFeedRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/app/home');
  await collector.postJson('/api/item-feed/FetchItemFeed', token, { maxItems: 50, offset: 0 });
  return collector.toRaw();
}

/** What `fetchActivityFeedRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processActivityFeed = processorFor(activityFeedProcessor, 'fetchActivityFeedRaw');

/** `fetchActivityFeedRaw`, then `processActivityFeed` in `mode` (default `json`). */
export async function getActivityFeed<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<ActivityFeedStandard, M>> {
  return processActivityFeed(await fetchActivityFeedRaw(mychartRequest), mode);
}
