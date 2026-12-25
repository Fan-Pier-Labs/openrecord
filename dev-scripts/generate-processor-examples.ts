#!/usr/bin/env bun
// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Regenerate `docs/processor-layer-examples.md`: every read capability run
 * against fake-mychart in all four output modes, so the examples in the docs
 * are real output rather than hand-typed guesses.
 *
 * Needs a fake-mychart on localhost:4000 (or FAKE_MYCHART_HOST) — and it must
 * be the **container**, not the dev server:
 *
 *   docker compose -f docker-compose.ci.yaml up -d --build --wait
 *   bun dev-scripts/generate-processor-examples.ts
 *
 * `bun run dev` renders a handful of pages slightly differently from the
 * production build, which shifts the character counts this doc prints. CI
 * regenerates against the container and diffs, so a doc generated from the dev
 * server fails that check with ~150 lines of byte-count churn and regenerating
 * again from `dev` only entrenches it.
 *
 * A `bun run start` in the worktree is not close enough either, for a second
 * reason: it answers `application/json` where the container answers
 * `application/json;charset=utf-8`, and `raw` mode records each response's
 * header verbatim. That one shows up as a diff in capabilities the PR never
 * touched — the same false signal the pinned clock below exists to remove,
 * arriving from a different direction.
 *
 * Signs in as Homer Simpson — fake data only. Nothing here ever touches a real
 * instance.
 *
 * The clock is pinned, so running this on any day, anywhere, writes the same
 * bytes.
 */

import { setSystemTime } from 'bun:test';
import { writeFileSync } from 'fs';
import { join } from 'path';

import { myChartUserPassLogin } from '../scrapers/myChart/auth/login';
import type { MyChartRequest } from '../scrapers/myChart/core/myChartRequest';
import { OUTPUT_MODES, type OutputMode } from '../scrapers/myChart/processors/processor';
import { CAPABILITIES, acceptsModeParam, executeCapability, isPublicCapability } from '../clients/shared/capabilities';

const HOST = process.env.FAKE_MYCHART_HOST ?? 'localhost:4000';

// Everything below is committed, so it must not depend on when or where it runs.
// The scrapers date-stamp some of their requests from the system clock, in local
// time — vitals' `endInstantIso`, and past-visits' `oldestRenderedDate`, which is
// also the cutoff deciding how far back the pagination walks, so the calendar
// changed which visits the doc contained and not merely how a URL read. Freeze
// both the instant and the zone, before any scraper runs.
//
// The instant sits after the newest past-visit fixture (2026-01-10) and every
// vitals reading, and before the earliest upcoming visit (2026-04-08), so "past"
// and "upcoming" in the examples still mean what they say.
process.env.TZ = 'UTC';
setSystemTime(new Date('2026-02-01T00:00:00Z'));

/** Above this, a raw or json example is cut and the cut is said out loud. */
const MAX_EXAMPLE_CHARS = 12_000;

type ArgSupplier = (session: MyChartRequest) => Promise<Record<string, unknown>>;

/** Arguments for the capabilities that need one, taken from live data like the integration test does. */
const ARGS: Record<string, ArgSupplier> = {
  get_visit_notes: async (s) => ({ csn: await firstVisitCsn(s) }),
  get_visit_avs: async (s) => ({ csn: await firstVisitCsn(s) }),
  get_note_content: async (s) => {
    const csn = await firstVisitCsn(s);
    const notes = (await executeCapability(s, 'get_visit_notes', { csn, mode: 'json' })) as {
      lrpID: string;
      noteList: Array<{ hnoID: string; hnoDAT: string }>;
    };
    const note = notes.noteList[0]!;
    return { csn, lrp_id: notes.lrpID, hno_id: note.hnoID, hno_dat: note.hnoDAT };
  },
  get_message_thread: async (s) => {
    const inbox = (await executeCapability(s, 'get_messages', { mode: 'json' })) as {
      conversations: Array<{ hthId: string }>;
    };
    return { conversation_id: inbox.conversations[0]!.hthId };
  },
  get_letter_details: async (s) => {
    const letters = (await executeCapability(s, 'get_letters', { mode: 'json' })) as {
      letters: Array<{ hnoId: string; csn: string }>;
    };
    return { hno_id: letters.letters[0]!.hnoId, csn: letters.letters[0]!.csn };
  },
  get_provider_details: async (s) => {
    const team = (await executeCapability(s, 'get_care_team', { mode: 'json' })) as {
      ProvidersList: Array<{ ID: string }>;
    };
    return { provider_id: team.ProvidersList[0]!.ID };
  },
};

async function firstVisitCsn(session: MyChartRequest): Promise<string> {
  const past = (await executeCapability(session, 'get_past_visits', { mode: 'json' })) as {
    visits: Array<{ Csn: string | null }>;
  };
  const csn = past.visits.find((v) => v.Csn)?.Csn;
  if (!csn) throw new Error('fake-mychart returned no past visit with a CSN');
  return csn;
}

function fence(language: string, body: string): string {
  return `\`\`\`${language}\n${body}\n\`\`\``;
}

function clipped(text: string): string {
  if (text.length <= MAX_EXAMPLE_CHARS) return text;
  return `${text.slice(0, MAX_EXAMPLE_CHARS)}\n… (truncated; ${text.length - MAX_EXAMPLE_CHARS} more characters)`;
}

function renderExample(payload: unknown): string {
  if (typeof payload === 'string') {
    // Markdown modes render as markdown, so the example reads the way a
    // client sees it. Indented one level under the <details> so headings in
    // the example stay inside the fold.
    return payload.trim();
  }
  return fence('json', clipped(JSON.stringify(payload, null, 2)));
}

/**
 * One thing in the raw records still changes on every run, and it is the fake's
 * doing rather than the processors': the per-session CSRF token it mints. Pin it
 * to a same-length constant so the doc only changes when the output does (CI
 * regenerates it and fails on a diff). Same length keeps the sizes table honest.
 * The clock-derived values in those records need no such patching: the frozen
 * clock above makes them deterministic at the source.
 */
function stable(doc: string): string {
  return doc.replace(/fake-csrf-token-[0-9a-f]{32}/g, `fake-csrf-token-${'0'.repeat(32)}`);
}

/**
 * Put a raw record's requests in a fixed order.
 *
 * A scraper that fires its calls with `Promise.all` records them in completion
 * order, so the same capability writes them in a different order run to run —
 * `get_health_summary` posts `FetchHealthSummary` and `FetchH2GHeader`
 * together, and either can land first. That makes this doc's diff a coin flip
 * and fails the CI check on whichever PR is unlucky, with no code change
 * behind it. Sorting by path keeps the document readable and deterministic;
 * the order requests happened to complete in was never the point.
 *
 * The request body is part of the key because path alone no longer separates
 * them: `get_care_team` posts one `GetProviderBioPrivate` per provider, and
 * those tie on path, so the sort left them in completion order and the coin
 * flip came back. The body is the provider id, which is stable per fixture.
 *
 * Only the doc is reordered. `RawResponse` itself is untouched, so a caller
 * still sees exactly what the scraper recorded.
 */
function orderRequests(output: unknown): unknown {
  if (output === null || typeof output !== 'object') return output;
  const record = output as { requests?: unknown };
  if (!Array.isArray(record.requests)) return output;
  const requests = [...(record.requests as { path?: string; method?: string; requestBody?: unknown }[])].sort((a, b) =>
    keyOf(a).localeCompare(keyOf(b)),
  );
  return { ...record, requests };
}

function keyOf(request: { path?: string; method?: string; requestBody?: unknown }): string {
  return `${request.path ?? ''} ${request.method ?? ''} ${JSON.stringify(request.requestBody ?? null)}`;
}

function sizeOf(payload: unknown): number {
  return typeof payload === 'string' ? payload.length : JSON.stringify(payload).length;
}

async function main(): Promise<void> {
  // The examples must be the fixtures, not whatever is left on the server. CI
  // runs the integration suite against this same container first, and a write
  // suite can file something a read here would then report — an EHI export
  // request lands in `get_requested_records` as a pending release, stamped with
  // the server's own date, which the pinned clock above cannot reach. That
  // showed up as a doc the generator could not reproduce the next day.
  const reset = await fetch(`http://${HOST}/reset`, { method: 'POST' });
  if (!reset.ok) throw new Error(`fake-mychart reset failed: ${reset.status}`);

  const login = await myChartUserPassLogin({ hostname: HOST, user: 'homer', pass: 'donuts123', protocol: 'http' });
  if (login.state !== 'logged_in') throw new Error(`fake-mychart login failed: ${login.state}`);
  const session = login.mychartRequest;

  // Every read that this server can answer. The `public` capabilities have
  // processors too, but they read CMS's NPI Registry rather than a MyChart —
  // and hard-code its URL, so there is no way to point one at the fake. Their
  // per-field contract is in `scrapers/npi/README.md`; running them here would
  // mean querying the real registry from a docs script.
  //
  // `get_appointment_slots` is left out too: the server lays its openings out from
  // its own clock, which this script cannot freeze, so the doc would change every
  // day. Its field contract is in `scrapers/myChart/chart/scheduling/README.md`.
  const reads = CAPABILITIES.filter(
    (c) => acceptsModeParam(c) && !isPublicCapability(c) && c.id !== 'get_appointment_slots',
  );
  const sections: string[] = [];
  const sizes: string[] = ['| Capability | raw | json | standard | concise |', '| --- | ---: | ---: | ---: | ---: |'];

  for (const capability of reads) {
    const args = ARGS[capability.id] ? await ARGS[capability.id]!(session) : {};
    const outputs: Partial<Record<OutputMode, unknown>> = {};
    for (const mode of OUTPUT_MODES) {
      outputs[mode] = orderRequests(await executeCapability(session, capability.id, { ...args, mode }));
    }
    sizes.push(
      `| \`${capability.id}\` | ${sizeOf(outputs.raw)} | ${sizeOf(outputs.json)} | ${sizeOf(outputs.standard)} | ${sizeOf(outputs.concise)} |`,
    );

    const argLine = Object.keys(args).length
      ? `\nArguments: ${fence('json', JSON.stringify(args))}\n`
      : '';
    const blocks = OUTPUT_MODES.map(
      (mode) =>
        `<details>\n<summary><code>mode: ${mode}</code> (${sizeOf(outputs[mode])} chars)</summary>\n\n${renderExample(outputs[mode])}\n\n</details>`,
    );
    sections.push(`### \`${capability.id}\`\n\n${capability.description}\n${argLine}\n${blocks.join('\n\n')}`);
  }

  const doc = [
    '# Processor layer: example output per capability',
    '',
    '**Generated** by `bun dev-scripts/generate-processor-examples.ts` against fake-mychart',
    "(Homer Simpson's chart — fake data, nothing real). Do not edit by hand; re-run the script",
    'after changing a processor. Field decisions are in',
    '[`processor-layer-proposal.md`](processor-layer-proposal.md).',
    '',
    `Every read capability this server can answer, in all four modes. Raw and JSON examples longer`,
    `than ${MAX_EXAMPLE_CHARS.toLocaleString()} characters are cut, and say so. The fake's per-session CSRF token is`,
    'pinned and the script runs on a frozen clock, so the doc only changes when the output does.',
    'The `public` capabilities are absent: they read CMS\'s NPI Registry rather than a MyChart,',
    'so this script has nothing to run them against — see [`scrapers/npi/README.md`](../scrapers/npi/README.md).',
    '',
    '## Sizes (characters)',
    '',
    ...sizes,
    '',
    '## Examples',
    '',
    sections.join('\n\n---\n\n'),
    '',
  ].join('\n');

  const out = join(import.meta.dir, '..', 'docs', 'processor-layer-examples.md');
  writeFileSync(out, stable(doc));
  console.log(`wrote ${out} (${reads.length} capabilities)`);
  process.exit(0);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
