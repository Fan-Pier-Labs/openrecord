// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import type { MyChartRequest } from '../../core/myChartRequest';
import { RawCollector, type RawResponse } from '../../core/rawResponse';
import {
  letterDetailsProcessor,
  lettersProcessor,
  type LetterDetailsStandard,
  type LettersStandard,
} from './letters.processor';
import { processorFor, type ModeOption, type ModeOutput, type OutputMode } from '../../processors/processor';

export type { LettersStandard, LetterStandard, LetterDetailsStandard } from './letters.processor';
export { lettersProcessor, letterDetailsProcessor } from './letters.processor';

/** `GET /app/letters` for the token, then `POST /api/letters/GetLettersList`. */
export async function fetchLettersRaw(mychartRequest: MyChartRequest): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/app/letters');
  await collector.postJson('/api/letters/GetLettersList', token, {});
  return collector.toRaw();
}

/** What `fetchLettersRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processLetters = processorFor(lettersProcessor, 'fetchLettersRaw');

/** `fetchLettersRaw`, then `processLetters` in `mode` (default `json`). */
export async function getLetters<M extends OutputMode = 'json'>(mychartRequest: MyChartRequest, { mode }: ModeOption<M> = {}): Promise<ModeOutput<LettersStandard, M>> {
  return processLetters(await fetchLettersRaw(mychartRequest), mode);
}

/**
 * `POST /api/letters/GetLetterDetails` `{ hnoId, csn }`. MyChart needs the
 * encounter (csn) alongside the note id; sending only one returns someone
 * else's letter or nothing at all.
 */
export async function fetchLetterDetailsRaw(mychartRequest: MyChartRequest, hnoId: string, csn: string): Promise<RawResponse> {
  const collector = new RawCollector(mychartRequest);
  const token = await collector.pageToken('/app/letters');
  await collector.postJson('/api/letters/GetLetterDetails', token, { hnoId, csn });
  return collector.toRaw();
}

/** What `fetchLetterDetailsRaw` returned, in `mode` (default `json`). Pure: no session. */
export const processLetterDetails = processorFor(letterDetailsProcessor, 'fetchLetterDetailsRaw');

/** `fetchLetterDetailsRaw`, then `processLetterDetails` in `mode` (default `json`). `null` for an unknown letter. */
export async function getLetterDetails<M extends OutputMode = 'json'>(
  mychartRequest: MyChartRequest,
  hnoId: string,
  csn: string,
  { mode }: ModeOption<M> = {},
): Promise<ModeOutput<LetterDetailsStandard | null, M>> {
  return processLetterDetails(await fetchLetterDetailsRaw(mychartRequest, hnoId, csn), mode);
}
