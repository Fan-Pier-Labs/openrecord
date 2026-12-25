// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import { upcomingOrdersProcessor, type UpcomingOrdersStandard } from './upcomingOrders.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { UpcomingOrdersStandard, UpcomingOrderStandard } from './upcomingOrders.processor';
export { upcomingOrdersProcessor } from './upcomingOrders.processor';

/** `GET /app/upcoming-orders` for the token, then `POST /api/upcoming-orders/GetUpcomingOrders`. */
export async function fetchUpcomingOrdersRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/app/upcoming-orders');
  await collector.postJson('/api/upcoming-orders/GetUpcomingOrders', token, {});
  return collector.toRaw();
}

/** What `fetchUpcomingOrdersRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processUpcomingOrders = processorFor(upcomingOrdersProcessor, 'fetchUpcomingOrdersRaw');

/** `fetchUpcomingOrdersRaw`, then `processUpcomingOrders` in `mode` (default `json`). */
export async function getUpcomingOrders<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<UpcomingOrdersStandard, M>> {
  return processUpcomingOrders(await fetchUpcomingOrdersRaw(mychartRequest), mode);
}
