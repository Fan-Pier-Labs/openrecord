# CLAUDE.md

Health data platform that connects to Epic MyChart portals to scrape and consolidate a patient's
medical records (30+ data categories). Every client (see the repo map) runs on one shared scraper core.

Proprietary source-available license (see `LICENSE`) — personal/educational use only; no commercial
use, redistribution, or SaaS offerings without written permission from Fan Pier Labs.

**This file is an index of invariants, not a changelog.** It loads on every session, so keep it
short and put detail in `docs/` or the relevant `README.md`. See [Keeping this file small](#keeping-this-file-small).

## Repo map

| Path | What it is |
| --- | --- |
| `scrapers/` | Shared scraper core. **Every folder holds the `README.md` documenting that scraper**; the map is [`scrapers/README.md`](scrapers/README.md) |
| `shared/` | Used by scrapers and clients: logger, `DetailedError`, telemetry, host limiter, codecs |
| `clients/shared/` | Client-only: capability registry, MCP server (`mcp-server/`), browser password reader (`read-local-passwords/`) |
| `clients/npm-package/` | The `mychart-cli` CLI and importable library |
| `clients/claude-desktop-extension/` | `.mcpb` for Claude Desktop: shared MCP server + setup widget + calendar sync |
| `clients/expo-app/` | Expo/React Native iOS app (scrapers run on-device, plus an agent loop) |
| `fake-mychart/` | Next.js stand-in for real MyChart — dev + all integration tests |
| `openrecord-splash/` | Static splash site + the browser demo |
| `openrecord-demo-lambda/` | AI proxy behind the demo and the app's free tier |
| `dev-scripts/` | Run-it-yourself diagnostics (never `import.meta.main` blocks in product code) |

## Simplicity First

- **Prefer the smallest change that solves the stated problem.**
- **Don't add configurability** — options objects, env vars, config fields — unless explicitly
  asked. Hardcode sensible constants instead.
- **Don't add a dependency or an AST/parser-based solution** when a regex or a few lines of plain
  code will do. The reverse holds for a real format or protocol — CBOR, JWT, zip, dates: reach for a
  library the repo already depends on rather than hand-rolling a decoder for it.
- **One scraper method, one MyChart request.** A second one needs a reason a live instance forced:
  the first answer decides whether it is sent, and the comment names the instance and what it
  answered. Never re-fetch what the caller had to fetch to call you — take it as an optional
  parameter instead.
- If a more general solution is genuinely warranted, **propose it in one sentence and wait for
  approval** before implementing.

## Invariants

Break one of these and it fails silently, in production, on someone's medical record. Rationale and
detail for every line here is in [`docs/architecture.md`](docs/architecture.md).

- **Every post-login call goes through `makeAuthenticatedRequest`**, never raw `request.makeRequest`.
  It detects an expired session, silently re-logs-in, restores the active proxy patient, and retries
  once. Raw `makeRequest` is only for the pre-login world.
- **Every outbound request leaves through `scraperFetch` (`scrapers/http.ts`)** — it owns the browser
  headers, the cookie jar, the per-host permit (10 in flight per host, process-wide) and the 2-minute
  deadline. A second fetch path loses all four; `http.unit.test.ts` fails the build if one appears.
  There is no injectable `fetchFn`; tests use `setTestTransport` / `req.transport`.
- **A read scraper returns the raw MyChart response; its processor decides what a caller sees.**
  `fetch…Raw` records every request into a `RawResponse` and never edits a field; the sibling
  `.processor.ts` builds the standard object (MyChart's own field names, derived fields under new
  names, markup only in `raw`) and `mode` picks `raw` / `standard` / `concise` / `json`. Never
  rename a field or drop one for being empty — [`docs/processor-layer-proposal.md`](docs/processor-layer-proposal.md).
- **Medical data passes through as-is.** Never degrade a value on its way to the caller: no
  rounding, truncating, summarizing, unit conversion, re-encoding or tidying of what MyChart sent. A
  derived form goes beside the original under a new name, never in its place. *Leaving out* is not
  *degrading*: `concise` and `standard` may omit what no caller acts on because there is too much of
  it, but never anything clinical (a value, its unit, range, flag or date, the words of a note or
  report), and whatever a mode shows, it shows exactly. `raw` always carries everything, so there is
  always a way to get all of it. Lossy encoding is only ever the user's choice: a JPEG they asked for
  sits beside a lossless way to the same pixels (the CLO bytes, a 16-bit PNG or TIFF), never instead
  of one. When unsure whether something matters, keep it.
- **A scraper's `README.md`, in its own folder, is that scraper's documentation** — endpoints,
  request bodies, the behaviours that bite, the research behind them, and its per-mode field
  contract. Change how it talks to MyChart and you update that file in the same PR. Index:
  [`scrapers/README.md`](scrapers/README.md).
- **`clients/shared/capabilities/` is the single source of truth for what the product can do.** Every
  client derives its surface from it; none hand-maintains a list — including account-free lookups,
  which are `kind: 'public'` and whose `run` takes no session, so they cannot reach a chart. Add an
  entry and it ships everywhere. `capability-parity.unit.test.ts` fails if a client drops one.
- **Only a caller that can collect a 2FA code may make MyChart send one** — renewal and background
  work use `machineLogin`, never `humanLogin`. [`docs/login-modes.md`](docs/login-modes.md).
- **An error says its cause in a code, not in its wording, and carries no chart data in anything a
  log reads** — a `code` (`shared/errorCodes.ts`) on every throw and every `state: 'error'` result;
  `code`/`status`/`path`/`message` are safe to log, `detailedMessage` is what clients show. A code is
  semver-stable, a message is not: [`docs/error-codes.md`](docs/error-codes.md).
- **An empty result and a failed read are never the same value.** "Nothing owed", "no coverage on
  file", "a blank note" are claims about the chart. A redirect to Home, a refusal, a zero-byte
  download and a shape we don't recognize are not, and a caller storing records cannot tell them
  apart afterwards. Where the code cannot tell them apart either, it throws with a code.
- **A missing identifier never reaches MyChart as a string.** `encodeURIComponent(undefined)` is
  `"null"` and `URLSearchParams` writes `"undefined"`; MyChart answers both 200 with an empty body,
  which reads as "no document". Check every id a request needs and refuse by code before sending.
- **Never read a chart without asserting whose it is.** MyChart's active patient is server-side
  session state, so every chart-touching capability asserts the patient first and refuses with the
  fix rather than returning the wrong family member's record.
- **fake-mychart must behave EXACTLY like real MyChart** — response shapes, field casing, pagination
  sizes, status codes, server-side enforcement. It is a faithful stand-in, not a convenience mock.
  Never simplify a contract to make a test easier; size the fixture around the real behavior.
  Response shapes are held to skeletons generated from live captures, every `/api/*` POST requires a
  CSRF token, and `/mode` switches between the two captured Epic releases. See `fake-mychart/README.md`.
  **A behavior you found on a real instance is not fixed until the fake reproduces it** — a unit test
  with a hand-written mock does not cover it, because the integration suite runs against the fake. If
  you cannot teach the fake, open an issue and link it from the PR.

## Verify Against Reality Before Claiming

For any MyChart/API behavior, **never infer a contract from fixtures, stale doc captures, or a small
sample of failing instances.** You have credentials — probe a real instance, and state the
denominator ("7 of 7 statements on 1 instance") in the PR and in the code comment for anything a
reader would otherwise take as general. If nothing you can reach exercises the path, say "unverified
on N instances", mark it unimplemented in the code rather than guessing a shape, and say so to the
user: they may have an account that reaches it. Never model unobserved behavior in the fake server.
**Never take an action that could trigger a 2FA SMS to the user without asking first.**

## Key commands

| Command | What it does |
| --- | --- |
| `bun run lint` | ESLint — **type-aware**: install every package's deps and build `clients/npm-package` first, or it lints the wrong thing. See [`docs/testing.md`](docs/testing.md#lint) |
| `bun run typecheck` | Typecheck the shared core (strict). CI also runs `clients/expo-app` and `clients/npm-package` (the latter needs `bun run build` first) |
| `bun run test` | Every `*.unit.test.ts`. **Needs `bun install` in `clients/shared` and `clients/claude-desktop-extension` first** — the parity test imports both |
| `bun run test:integration` | Every `*.integration.test.ts` (needs the compose service + built CLI) |
| `bun run test:coverage` | Unit + integration with the 75%-per-file gate — see [`docs/testing.md`](docs/testing.md) |
| `bun run test:real-mychart` | Every `*.real-mychart.test.ts`, against a real account. By hand only |
| `bun run cli mychart [flags]` | Run the CLI scraper. `--help`, `--list-capabilities` (both take `--show-all`) and `--host <host> --action <id> --arg k=v` are self-documenting — [reference](clients/npm-package/docs/cli.md) |
| `bun run fake-mychart` | Fake MyChart dev server on a **random port in 4000-5000**, printed at startup, so parallel worktrees don't collide. `PORT=4000` pins it — needed by anything defaulting to `localhost:4000`. Sign in as `homer`/`donuts123` (`marge` for 2FA) |
| `cd clients/claude-desktop-extension && bun run pack` | Build `openrecord.mcpb`. `./deploy.sh` there releases it — never sign it, Claude Desktop can't open a signed bundle |
| `cd clients/npm-package && bun run build` | Build the CLI binary at `clients/npm-package/dist/cli.cjs` |
| `docker compose -f docker-compose.ci.yaml up -d --build --wait` | Start the CI fake-mychart (port 4000); `down -v` to stop |
| `bun scrapers/list-all-mycharts/probes/probe-mount-discovery.ts` | Mount discovery against all ~750 directory hosts. Run after touching discovery |

## Tests

**A test file's *filename* decides which suite it runs in, not its folder.** Every `test*` script
selects on the suffix and nothing else.

| Suffix | Needs | Runs in CI |
| --- | --- | --- |
| `*.unit.test.ts` | nothing — no network, no server, no credentials | yes |
| `*.integration.test.ts` | the fake-mychart server from `docker-compose.ci.yaml` | yes |
| `*.real-mychart.test.ts` | credentials for a **real** MyChart account | **never** |

- **A file that forgets its suffix never runs**, which looks exactly like passing.
  `tests/suite-naming.unit.test.ts` fails the build on any unsuffixed `*.test.ts`. No allowlist —
  a suite that can't run belongs behind `it.skip`.
- **Every integration suite shares one server and must reset it in its own `beforeAll`**
  (`resetFakeMyChart`), because Bun runs files in directory-entry order, not alphabetically.
- **A scraper test goes in the `__tests__/` beside the code it tests**, not in `myChart/__tests__/`
  (cross-cutting suites only) and never in a client package that re-exports the scraper.
- **Never assert against logic pasted into the test file.** Import the real function; if a module
  isn't importable because it runs at load time, guard it with `if (import.meta.main)` and export.

- **The Android CI smoke tests may never be able to reach a real model** —
  [`docs/testing.md`](docs/testing.md#android-smoke-tests).

Details — the coverage gate, CI integration setup, known gaps: [`docs/testing.md`](docs/testing.md).

## Rules

- **NEVER modify or delete anything in the macOS Keychain or a browser keychain that we did not
  create.** Read-only is OK. The sole exception is the MCPB's own items under service
  `openrecord-mcpb`, which `clients/shared/mcp-server/secret-store.ts` owns outright.
- **Repair a passkey's `signCount` by +1, never a round number** — it must equal what the server
  last accepted ([`docs/cli.md`](docs/cli.md#sign-count)).
- **NEVER make changes in AWS without explicit user direction.** No `create-*`/`delete-*`/`update-*`/
  `put-*`, ECS/ALB/IAM/Secrets/RDS/S3/CloudFront writes. Read-only calls (`describe-*`, `list-*`,
  `get-*`) are fine, as is running an official deploy script when asked to deploy. If a deploy fails
  partway and leaves orphan resources, **stop and ask** before cleaning up.
- **NEVER use `git stash`.** Ask first.
- **NEVER upload PII to git or GitHub.** Review staged changes before committing. Names, emails,
  phone numbers, addresses, dates of birth, record numbers, patient ids, credentials — and also
  **body parts, diagnoses, procedure names, series descriptions, and dates of medical events** taken
  from real patient data. That applies to commit messages, PR descriptions, docs, and code comments,
  not just code. Use generic examples.
- **Never write PHI into the repo folder, not even for a minute.** Every capability that saves a
  file defaults its output to the current directory: `download_document`,
  `download_imaging_study`, `download_billing_statement`, `get_message_attachment`, `save_file`.
  Pass `--output` with a path outside the checkout, and do the same in any script of your own that
  saves a response body. `download_imaging_study` names each file after the body part and series
  description, so the filenames are PHI before you open anything. A `.gitignore` entry is not the
  answer: an ignored file still sits in the working tree, survives a branch switch, and lands in
  the first `git add -A` run after someone widens a rule. The ignore lines for patient files are a
  net, not permission. If you find patient data in the tree, delete it and say so in your report.
- **Credentials live outside the checkout too.** `MYCHART_PASSKEY_DIR` defaults to
  `.passkey-credentials` **in the current directory**, so a CLI run from this repo drops WebAuthn
  private keys for live portal accounts inside it. Set that variable to a directory outside every
  checkout, `700`, and keep it there. One of those files is enough to sign in to a real person's
  chart unattended, with no password and no code, and the store is written on every sign-in, not
  just at registration.
- **NEVER use `dangerouslySetInnerHTML`.** External HTML must be sanitized (DOMPurify) or parsed into
  a typed tree and rendered as React elements. This is a health data app — XSS is unacceptable.
- **Machine-readable output owns stdout alone.** Under `--mode json` the banners, sign-in progress
  and request log go to stderr, so a caller can pipe the payload without scanning it for JSON.
- **NEVER take over the user's mouse** to drive the simulator — see
  [`docs/ios-simulator.md`](docs/ios-simulator.md).

## Comments & PR Bodies

- **Only write comments that explain non-obvious *why*.** No docblocks restating the signature, no
  narration of obvious steps.
- **PR bodies state what changed and why in a few lines** — don't overstate the value of code you
  are about to be asked to delete.
- **Never cite a commit SHA or file provenance you haven't verified** with `git log` / `git show` in
  this session. The same holds for another PR's or branch's state: read it live in the same breath as
  the claim, never from memory or an earlier read. A squash merge leaves no parent link, so conflicts
  resolved against another open branch come back when it lands.

## Workflow

- **When the user asks for a code change, open a PR by default once the change is made** — commit,
  push the branch, and create the PR without waiting to be asked a second time. Never push directly
  to `main`; CI (lint, tests, build) must pass.
- **NEVER merge a PR or enable auto-merge without the user's explicit permission.** That permission
  is to you, for that PR; it does not transfer to another agent or session and you may not pass it on.
- **A behavior change lands with its paperwork in the same PR**: the code registered in
  `shared/errorCodes.ts` and `docs/error-codes.md` with its retry answer, and a CHANGELOG entry
  whenever a consumer-visible shape or outcome changes — a mode's output included.
- **Test what's reasonable, not everything.** Scraper and utility logic, parsing, anything with edge
  cases or a failure mode that would be silent — write the test. Docs, comments, config tweaks, and
  changes whose only assertion would restate the diff — don't. Name the file for the kind of test it
  is.
- **Every interactive element in the Expo app needs a `testID`**, added in the same diff — enforced
  by `clients/expo-app/src/__tests__/testids.unit.test.ts`.
- `gh pr edit` fails (Projects Classic deprecation); use
  `gh api repos/Fan-Pier-Labs/openrecord/pulls/<N> -X PATCH -f title="…" -f body="…"`.
- Embed images/videos in a PR comment: `gh pr comment <N> --attach ./demo.mp4` (gh ≥ 2.99).

### Scope of PRs

**One PR = one concern.** Don't bundle probe scripts, exploratory docs, or unrelated fixture
rewrites into a bug-fix PR. **A PR that reaches data we could not reach before, or fixes a read that
was returning the wrong answer, is the easiest kind to approve** — keep it clear of refactors so it
can merge on its own evidence. To correct a pushed branch, add a normal follow-up commit — force-push
is blocked.

### Keeping this file small

Every session pays for this file in context, so length is a real cost. **Maintaining it means
adding, editing, *and deleting*** — it reached 65KB by only ever being appended to.

- **Leave it the same size or smaller.** If a change genuinely belongs here, look for something to
  shorten or delete in the same PR.
- **Write a line here only if getting it wrong breaks something and the code wouldn't tell you.**
  Everything else is discoverable by reading the repo.
- **Detail belongs in `docs/`, the package's README, or the scraper's own README**; this file gets
  the one-line rule and the pointer. Rationale, history, endpoint lists, signatures, per-file
  inventories, test names and exhaustive flag lists all go there — don't restate the code here.
- **Prune on sight.** Stale, duplicated, or now-documented-elsewhere lines get deleted in whatever
  PR you're already writing — no permission needed.

## Reference docs

- [Architecture](docs/architecture.md) — the invariants above, with the reasoning
- [Testing](docs/testing.md) — suites, CI integration, the coverage gate
- [Infrastructure](docs/infrastructure.md) — AWS, deployments, splash + demo, lambdas, S3, secrets
- [iOS simulator](docs/ios-simulator.md) — `maestro-cli`, sim sessions, testID rules
- [CLI](clients/npm-package/docs/cli.md) and [library API](clients/npm-package/docs/api.md) references
- [Scrapers](scrapers/README.md) — the map; each scraper's own README is its documentation
- [Scraping guide](scrapers/SCRAPING.md) — finding the request the web UI sends, and the traps
- Package READMEs: `fake-mychart/`, `clients/claude-desktop-extension/`, `clients/npm-package/`,
  `openrecord-demo-lambda/`, `openrecord-splash/`

## Memory

Persistent memory lives in markdown at `claude-memory/` (this replaces the built-in auto-memory,
which is disabled here). Read `claude-memory/MEMORY.md` at the start of a conversation. It holds
repo-level entries only — **anything about one scraper belongs in that scraper's README**, not in
a memory topic file.

- **Save**: stable patterns confirmed across interactions, architectural decisions, user workflow
  preferences, solutions to recurring problems.
- **Never save**: PII of any kind, session-specific state, unverified conclusions, or anything that
  duplicates this file.
- Check existing files first, fix memories that turn out wrong, organize by topic not date.
