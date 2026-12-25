# Fake MyChart

A standalone Next.js server that faithfully mimics Epic MyChart's web API surface. Pre-loaded with Homer Simpson fake data across 30+ medical data categories. All state lives in RAM — no database, no runtime services. Its only source dependency is the repo's `shared/` directory (the AMF3 writer and CLO wrapper encoder), which is why the Docker build context is the repo root rather than this directory — see `Dockerfile`.

## Why This Exists

1. **International engineers can't get real MyChart accounts** — signing up requires a US SSN and an active patient relationship with a hospital. This blocks engineers in India, Europe, etc. from developing or testing scrapers.
2. **CI needs a real HTTP target** — unit tests use in-process mocks, but integration tests need an actual server to exercise the full login flow, cookie handling, redirects, and HTML parsing.
3. **Fast iteration** — no rate limits, no 2FA emails to wait for, no session expiry surprises. The fake server responds instantly and accepts a fixed 2FA code.

## Credentials

| User    | Username | Password    | 2FA Required by Default |
|---------|----------|-------------|-------------------------|
| Homer   | `homer`  | `donuts123` | No                      |
| Marge   | `marge`  | `donuts123` | Yes (TOTP enabled)      |

The **login-time** 2FA accepts the fixed code `123456`, or a live TOTP code
for the account's stored secret (marge seeds `JBSWY3DPEHPK3PXP`) — real
MyChart validates real codes, and this is what lets a client's silent
re-login (stored TOTP secret → generated code) be tested end to end. The
fixed code is unrelated to TOTP *setup*, below, which mints a fresh secret
per enrollment and verifies against that.

- `homer` logs in directly.
- `marge` exists for testing the 2FA path — her login always returns the secondary-validation page until you submit the code.

### The outbox: codes the fake "sends"

Every `SendCode` mints a random 6-digit code, as real MyChart does, and delivers it to an
in-memory outbox instead of a phone or inbox. `Validate` accepts any code sent to that account,
alongside the fixed `123456` and a live TOTP code. Read it at `GET /outbox`: JSON for a
test, a page that refreshes itself for a browser. `?username=marge` narrows it to one account.
`POST /reset` empties it. Like `/mode` and `/reset`, it is test control, not MyChart surface.

```bash
curl -s 'http://localhost:4000/outbox?username=marge'
# {"messages":[{"id":1,"username":"marge","channel":"sms","code":"402913","sentAt":"…"}]}
```

A test can finish a sign-in the way a patient would (read the code, then submit it), or check
that a flow sent nothing. Helpers: `readOutbox` in
`scrapers/myChart/__tests__/fake-mychart/outbox.ts`.
- Toggling TOTP via the settings UI (or the `UpdateTwoFactorTotpOptInStatus` endpoint) only affects the per-user UI flag (`IsTotpEnabled` returned by `GetTwoFactorInfo`). It does NOT change whether login requires 2FA — that's a fixed per-user behavior (off for homer, on for marge). The CLI's `--set-up-totp` / `--disable-totp` flow can therefore keep using username+password without ever needing a 2FA code. Use `POST /reset` to restore both users to their seed state.

### TOTP setup is cryptographically real

The authenticator-app setup flow is not stubbed:

- `POST /api/secondary-validation/TotpQrCode` mints a **fresh 160-bit Base32 secret per call** and holds it pending on the user (real MyChart does the same — an abandoned setup leaves the account untouched).
- `POST /api/secondary-validation/VerifyCode` validates the submitted code against that pending secret — or, during opt-out, against the account's committed secret — using RFC 6238 (`src/lib/totp.ts`: HMAC-SHA1, 6 digits, 30-second step, ±1 step of slack). A wrong code gets a 400.
- `POST /api/secondary-validation/UpdateTwoFactorTotpOptInStatus` commits the pending secret on opt-in and clears it on opt-out.

`FAKE_MYCHART_ACCEPT_ANY` **does not** bypass code validation. That knob loosens credential lookup; the code check is the one genuinely computational step in the setup flow, and waving it through would mean a client that fabricated six digits passed CI.

`marge` is seeded with the standard test secret `JBSWY3DPEHPK3PXP`, since she starts with TOTP already enabled.

### Passkey assertions are cryptographically verified

Passkey sign-in is a real WebAuthn ceremony, not a `rawId` lookup.

- `POST /api/passkey-management/CreatePasskey` parses the attestation object it is
  sent and keeps the credential's **COSE public key** with the stored entry
  (`src/lib/webauthn.ts`). ES256 (`-7`) and RS256 (`-257`) are both accepted,
  which are the two algorithms `GenerateCreateRequest` advertises in
  `pubKeyCredParams` — a credential registered under either one has to be able
  to sign in afterwards. The key is never serialized back out: no real instance
  returns it, so the passkey endpoints project it off every response.
- `POST /Authentication/Login/GetPasskeyGetParams` mints a fresh 32-byte
  challenge, as a real instance does, and now **holds** it. Each is good for
  one assertion and expires after the 60 seconds the response's `Timeout` and
  `ExpirationInstantIso` advertise. `POST /reset` forgets them all.
- `POST /Authentication/Login/DoLogin` with `Type: "PasskeyLogin"` checks, before
  the signature-counter rule: the client data parses, its `type` is
  `webauthn.get`, its `challenge` is one this server issued and has not already
  spent, its `origin` is this instance, the `rpIdHash` in `authenticatorData` is
  SHA-256 of the RP id (the origin's hostname — both `rp.id` and `RpId` go out
  empty, which tells the authenticator to derive it that way), and the signature
  over `authenticatorData || SHA-256(clientDataJSON)` verifies against the stored
  public key. So a forged, replayed, tampered or absent signature does not get in,
  and neither does an assertion over a challenge the server never handed out.

#### The checks come from `@simplewebauthn/server`

Attestation parsing and every check above are
[`@simplewebauthn/server`](https://simplewebauthn.dev)'s, rather than hand-rolled
CBOR, COSE and signature code. Two things stay here because they are Epic's
behaviour, not the spec's: the signature-counter rule (`src/handlers/auth.ts`; the
library's own counter check is turned off by passing a stored counter of 0), and
which algorithms a registration may use. `src/lib/__tests__/webauthn.unit.test.ts`
checks the result against blobs a browser authenticator produced, so a library
upgrade that started refusing a real browser's assertion would fail there.

**Every refusal answers the same `login failed` page a replayed counter gets.**
That is deliberate, and it is the one thing here that is not modelled on an
observation: what a real Epic instance answers for a bad signature has never
been captured — not on the 9 instances probed nor the one real account (see
`scrapers/myChart/auth/README.md`). Inventing a distinct surface would hand
clients a contract no instance was seen to have, so a client **cannot** use this
server to learn how Epic reports a bad assertion; it can only learn that Epic
refuses one. If the real surface is ever captured, the branch in
`src/handlers/auth.ts` is where it goes.

`FAKE_MYCHART_ACCEPT_ANY` does not loosen this, for the same reason it does not
loosen TOTP code validation: it widens credential lookup, and the signature is
the one genuinely computational step in the flow.

Set `FAKE_MYCHART_ACCEPT_ANY=true` to accept any username/password (treated as homer).
Set `FAKE_MYCHART_REQUIRE_2FA=true` to force every login (including homer's) through the 2FA flow.

## Proxy (Multi-Patient) Records

`homer` has proxy access to his three kids, plus Lisa's record at a second
organization, so the "one login, several charts" shape is exercisable:

| Record        | `IsSelf` | Profile name             | DOB        | MRN |
|---------------|----------|--------------------------|------------|-----|
| Homer (self)  | `true`   | Homer Jay Simpson        | 05/12/1956 | 742 |
| Bart          | `false`  | Bartholomew JoJo Simpson | 04/01/2014 | 744 |
| Lisa          | `false`  | Lisa Marie Simpson       | 05/09/2016 | 745 |
| Maggie        | `false`  | Margaret Evelyn Simpson  | 01/12/2024 | 746 |
| Lisa (Shelbyville Clinic) | `false` | Lisa Marie Simpson | 05/09/2016 | 1745 |

`marge` has no proxy access at all, covering the single-record account. Note
that her `/ProxySwitch` still returns a **one-entry list containing herself** —
captured from two live single-record accounts. An empty list is not a shape that
has ever been observed.

### The account holder is NOT the record with a blank id

**Every record, self included, carries a long opaque `WP-…` id** — 84-90
characters, different on every organization, meaningless outside the session
that produced it. The account holder's record is identified by `IsSelf: true`
and nothing else.

This is worth stating loudly because this fake previously modelled self as the
empty string. That shape came from a hand-written mock in the original PR, was
never observed anywhere, and does not exist on any instance measured: UCSF
(`/ucsfmychart`), Renown (`/mychart`) and Carson Tahoe (`/patientportal`) all
give the account holder a real `WP-…` id. Anything that needs "the account
holder" must key off `IsSelf`; never parse, construct or compare an id to find
it.

Two more details reproduced from the live captures:

- The self entry's `LinkUrl` is a **bare `inside.asp` with no query string** —
  not `?mode=self`. Following it is what returns you to the account holder.
- `LinkUrl` is relative and un-prefixed on UCSF and Carson Tahoe; Renown serves
  a prefix-absolute `/mychart/inside.asp`. The fake emits the relative form —
  the majority shape, and the harder one for a scraper to resolve.

The proxy list shows a short name ("Bart Simpson") while the profile page
carries the legal name ("Bartholomew JoJo Simpson"). Real portals do this, and
any code verifying a switch has to tolerate it.

A record linked from another organization (Epic's "Happy Together") is
labelled with that organization in parentheses: Homer's list also carries
`Lisa (Shelbyville Clinic)`, Lisa's record at a second health system. **This
label shape is modelled from the report on #552, not captured** — whether a real
label keeps the surname is unconfirmed — and it is the case the proxy name
checks strip parentheses for. "Lisa" alone is ambiguous between her two
records; the exact label picks one.

### Per-record chart data

Switching context changes what **every** endpoint returns, not just the profile.
Each child has their own medications, allergies, health issues, immunizations,
care team and insurance. A category a child has no data for comes back
structurally empty — same envelope, empty lists — and **never** falls back to
the account holder's data. A parent's prescriptions appearing inside a child's
chart is the worst failure this codebase could ship, so the fallback direction
is always "empty", never "inherit".

Account-level data (TOTP config, passkeys) is deliberately *not* scoped to the
active record — it belongs to the login, not to a patient.

### Endpoints

- `GET /ProxySwitch` → `ProxySubjectList` plus `ShowFriendsAndFamily`, `ShouldTryAgain`, `ShowPersonalInformation`, `ShowAccountSettings`, `AvailableLanguageList`, `CurrentlySelectedTabColor`. Each subject carries `Id`, `Ids`, `DisplayName`, `DisplayText`, `PhotoUrl`, `PhotoMagicId`, `BlobToken`, `TabColor`, `LinkUrl`, `IsSelected`, `IsSelf`, `Loading`, `Disabled`, `ServiceAreaAbbreviationList`. **This shape is captured from two live instances, not inferred** — note `Ids` is an empty array, `DisplayText`/`PhotoMagicId` are `null`, `TabColor` is a number, `ServiceAreaAbbreviationList` is a string, and there is no `IdEmpty`/`IdPrefix`. No scraper reads any of them.
- `GET /inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=<id>` → 302 to `/Home`, switching the session's active record. An `eid` the account can't reach returns 403.
- `GET /inside.asp?mode=self` → 302 to `/Home`, back to the account holder.
- `GET /inside.asp` (bare, as served in the self `LinkUrl`) → when a proxy record is active, 302 to `?mode=self` and so back to the account holder; otherwise an ordinary page.

`/Home` renders whichever record is active, so the profile scraper reads the
proxy patient's details after a switch.

### Discovery modes

Real instances don't all expose the same surface, so the shape is switchable via
`POST /mode` (see below):

| `proxyDiscovery` | `GET /ProxySwitch` | `/Home` markup                            |
|------------------|--------------------|-------------------------------------------|
| `json` (default) | JSON list          | `.proxySubjectLink` anchors               |
| `html`           | 404                | `.proxySubjectLink` anchors               |
| `script`         | 404                | only `proxySubjects.push(...)` script blocks |

`script` mode is the awkward one: the payload lists the records but never says
which is active, so anything confirming a switch there has to fall back to the
profile page.

> **Only the `json` surface is verified.** The anchor markup and the
> personalization script blocks — their class names, `data-id` attributes,
> aria-labels and payload shape — are inferred, not captured. Agreement between
> the fake and the scraper on those two paths is self-consistency, not evidence
> about real MyChart. Replace them the moment a real Home page is captured.

## Deployment Shape and Discovery Modes

`POST /mode` flips the server between real MyChart shapes without a restart.
Independent knobs; every field is optional and omitted ones are left alone, so a
caller that cares about one doesn't silently reset the others.

```bash
curl -X POST http://localhost:4000/mode -H 'Content-Type: application/json' -d '{"mode":"root"}'
curl -X POST http://localhost:4000/mode -H 'Content-Type: application/json' -d '{"discovery":"meta-refresh"}'
curl -X POST http://localhost:4000/mode -H 'Content-Type: application/json' -d '{"discovery":"moved-host","movedHost":"127.0.0.1:4000"}'
curl -X POST http://localhost:4000/mode -H 'Content-Type: application/json' -d '{"proxyDiscovery":"script"}'
curl -X POST http://localhost:4000/mode -H 'Content-Type: application/json' -d '{"requireTerms":true}'
curl -X POST http://localhost:4000/mode -H 'Content-Type: application/json' -d '{"epicVersion":"August 2025"}'
curl -X POST http://localhost:4000/mode -H 'Content-Type: application/json' -d '{"failingEndpoints":["api/allergies/LoadAllergies"]}'
curl -X POST http://localhost:4000/mode -H 'Content-Type: application/json' -d '{"responseDelaySeconds":110}'
curl -X POST http://localhost:4000/mode -H 'Content-Type: application/json' -d '{"createPasskeyAnswer":"silent-not-kept"}'
curl http://localhost:4000/mode   # {"mode":"prefixed","discovery":"redirect","movedHost":null,"proxyDiscovery":"json","requireTerms":false,"epicVersion":"November 2025","failingEndpoints":[],"responseDelaySeconds":0,"createPasskeyAnswer":"confirms"}
```

- `mode` — **where MyChart is mounted.** `prefixed` (default, under `/MyChart`) or `root` (served from the domain root, the Cleveland Clinic shape). Requires re-login: the session discovered its path prefix at login time.
- `discovery` — **how `/` announces the mount.** Requires re-login for the same reason. Every value is a shape observed on a live instance:
  - `redirect` (default) — a 302 with a `Location` header.
  - `meta-refresh` — a 200 carrying an *absolute* `<meta http-equiv="refresh">`. The Renown shape; the absolute form is what breaks naive parsing.
  - `default-asp` — the multi-hop bounce almost every instance uses: `/` → `/MyChart/` → a bare relative `DefaultAsp` → `/MyChart/Authentication/Login?`. Only the last hop names the route, so reading one hop yields the nonsense prefix `DefaultAsp`. Root-mounted instances hop straight from `/` to `DefaultAsp` (adams.mychartcc.com).
  - `script` — a 200 whose body assigns `window.location`, with no refresh tag and no `Location` header (mydovetale.ca).
  - `landing-page` — a 200 affiliate chooser that redirects nowhere; the mount is only discoverable from the page's links, and a sister organization's portal on another host is linked alongside it (mychart.chihealth.com).
  - `moved-host` — the deployment now lives on a different hostname (patients.mycslink.org → mycslink.cedars-sinai.org). Pair it with `movedHost`.
- `movedHost` — **where `moved-host` sends the client.** Point it at another name for this same server — `127.0.0.1:4000` when the client came in on `localhost:4000` — to exercise the move without running a second server. Setting `discovery: "moved-host"` without it is a 400.
- `proxyDiscovery` — **which surface lists the patient records an account can access.** `json` (default), `html`, or `script`. No re-login needed.
- `requireTerms` — **whether login lands on the chart or on Terms & Conditions.** `false` (default) or `true`, which bounces every un-accepted session to `/Authentication/TermsConditions`. Wants a fresh login, since it gates sessions that haven't accepted yet. This was the `FAKE_MYCHART_REQUIRE_TERMS` environment variable, which needed a second server on another port to exercise.
- `epicVersion` — **which Epic release the instance behaves like.** `"November 2025"` (default) or `"August 2025"` — real Epic release names, read from the captured organizations' public FHIR `metadata` endpoints (`software.version`; Epic names releases by month). On November 2025, an unknown `/api/*` path or an API POST missing its `__RequestVerificationToken` gets ASP.NET's redirect dance (302 to `/Home/FourOhFour` or `/Home/FiveHundred`, then `/Home/Error?code=14`, a 200 error page), `keepalive.asp` answers `"0"` even for a live session (only `/Home/KeepAlive` tells the truth — the scrapers' `sessionStore` already knows this), and every test result carries the newer `canGenerateLLMSummary` / `feedbackSubmitted` / `isBedsideTablet` fields. On August 2025, the same failures return a bare 500 HTML page, `keepalive.asp` answers honestly, and the newer fields are absent. The login page's `core-4-header` bundle hash (the web-build fingerprint a session records as `mychartBuild`) differs per release too; the values are made up. The same split covers the legacy `/Clinical/CareTeam/*` endpoints, which enforce the antiforgery token exactly as the `/api/*` routes do; their payload does not vary by release (all four captured instances returned the identical envelope and field types). (Of the three captured instances, the August 2025 one reports that release directly; one November 2025 instance reports it directly and the third's release number wasn't readable, but its behavior is byte-compatible with November 2025.) No re-login needed.
- `failingEndpoints` — **which endpoints are down.** An array of paths below the mount (`api/allergies/LoadAllergies`; case and query string ignored, whole path only). Each one answers with the active release's server-error surface instead of its data — the FiveHundred → `/Home/Error?code=14` redirect dance ending in a **200** HTML page on November 2025, a bare 500 on August 2025 — exactly what an unhandled exception in that action produces on a real instance. Applied after the antiforgery and session gates, where a real action runs. `[]` restores everything. This is how `scrapers/myChart/__tests__/fake-mychart/serverErrors.integration.test.ts` proves a capability reports an outage instead of an empty chart in every output mode. No re-login needed. An entry can instead be `{"path": …, "contains": …}`: only requests to that path whose query string or body contains the text (case-sensitive) fail, so one account, order or flowsheet can be down while its siblings answer.

- `responseDelaySeconds` — **how slow the instance is.** Every post-login request is held that many seconds before it is answered; login itself stays quick. For exercising a client's handling of a tool call that outruns its host's limit — the Claude Desktop extension's `check_pending_call` — by hand in Claude Desktop. Keep it under 120, the scrapers' per-request deadline, or every request fails instead; a chart read makes at least two gated requests, so `110` pushes any data tool past the extension's 2.5-minute deadline. `0` restores it. No re-login needed.
- `createPasskeyAnswer` — **how `CreatePasskey` answers a registration.** `confirms` (default: the new passkey, which is stored), `silent` (a bare `{}`, the passkey stored) or `silent-not-kept` (a bare `{}`, nothing stored). No instance has been seen answering `{}`; the two silent shapes reach the client's read-back of `LoadPasskeyInfo`, which returns a passkey MyChart kept and throws `MYCHART_WRITE_NOT_CONFIRMED` for one it didn't. See `src/lib/passkeyRegistration.ts`.

`mode` and `discovery` are orthogonal — every combination works, and whichever
mount is active serves MyChart from exactly one prefix while the other 404s. A
root-mounted instance also 404s `/<anything>/Authentication/*`, matching real
root-mounted instances, so a wrong prefix guess can't quietly look like it
worked.

All of them are global to the process, so a test suite that depends on any of
them must set it rather than inherit whatever ran before it. `/reset` restores
the defaults.

## Response Shapes and Error Behavior (captured live)

The JSON the fake serves is held to the field set observed on three real
instances (one on Epic's August 2025 release, two behaving as November 2025), via two pieces:

- **`src/data/realShapes.ts`** — GENERATED skeletons of real responses, one per
  endpoint, every leaf a neutral default (`''`/`0`/`false`/`null`). Structure
  only, never data; dynamic id-keyed maps are collapsed to a single `"*"` key.
- **`src/lib/shape.ts` (`conformToShape`)** — route handlers conform every
  fixture to its skeleton: fields the fixture curates win, fields it omits are
  present with the neutral default. This holds for Homer, the kids' sparse
  datasets, and emptied categories alike, so a fixture can stay a readable
  story without silently dropping half the real field set.

**The trap: `conformToShape` cannot tell "this record has no value" from "the
fixture forgot this field."** Both come out as `''`. A fixture that invents its
own key (`VisitType`) instead of setting the real one (`VisitTypeName`) still
serves a complete, real-looking response — with the real field blank. The
visits fixture did exactly that, so `get_upcoming_visits` returned an
appointment whose `Date`, `Time`, `VisitTypeName` and `PrimaryProviderName`
were all empty strings, and a reader concluded the patient had nothing
scheduled. When you add or edit a fixture, set the fields a consumer actually
reads, and assert they survive the round trip — a `toBeDefined()` on the
envelope will not catch this. See `src/data/__tests__/visits.unit.test.ts`.

**The second trap: a wrong value conforms exactly as well as a right one.** A
flag that says a visit has no clinical note, for a CSN `get_visit_notes` will
happily answer for, is a complete, real-looking, well-shaped lie — and a
consumer that gates on the flag reports "no notes on file" for a patient who
has them. The same goes for a provider whose id changes between endpoints, a
balance that ignores its own payment, and a numeric field that is a string in
one place and a number in another. Where two endpoints describe the same fact,
tie them together in `src/data/__tests__/consistency.unit.test.ts` rather than
leaving them to agree by hand.

Behavioral contract, all verified against the same captures and enforced by
`scrapers/myChart/__tests__/fake-mychart/realBehavior.integration.test.ts`:

- **`GetList` accepts only groupType 0 and 1**, each returning ONE combined
  list holding labs, imaging and procedures together (there is no imaging-only
  groupType). Any other groupType is a 500 with ASP.NET Web API's
  `{"Message": "An error has occurred."}` body.
- **`GetDetails` answers an unknown orderKey with a 200 empty shell** — blank
  `orderName`/`key`, one result with no name and no components — never an error
  and never another order's data.
- **`GetConversationMessages` / `GetConversationDetails` key the thread on
  `id`, and reject a bad one *differently*.** The 500 `{"Message": "An error has
  occurred."}` every instance used to answer with was the *request*, not a dead
  endpoint: `conversationId` — which the mutating siblings do take — is
  rejected, and so is an id for a thread the record doesn't have. With `id`,
  both answer 200 with the conversation object. But the two disagree on how they
  say no, on all four instances checked: **Messages 500s, Details answers 200
  with a literal JSON `null`** (the same shape `GetVisitNotes` and
  `GetLetterDetails` use for unknown ids). A client that checks only the status
  code reads that null as a thread with nothing in it.
- **`Insurance/Coverages/GetPayors` is organization-level and served from
  `data/organization.ts`, not the per-patient dataset** — the same catalogue in
  every record, proxy or not, as captured (no patient identifier in the request,
  identical list with a real department id). POST-only with the antiforgery
  token enforced like `/api/*`; a GET gets the *not-found* surface (`code=14`),
  a token-less POST the 500 one. The legacy controller form-posts `encounterCsn`
  and `encounterDepartmentId`, both empty on the standalone page; an encounter
  the instance doesn't recognize is answered with **200 and an empty body, no
  content type** — never an error — which a scraper must not read as "no
  payers". `Fields` maps a coverage-form field to 1 (optional) or 2 (required).
- **`GetVisitNotes` / `GetLetterDetails` answer unknown ids with literal JSON
  `null`.**
- **Result enums are strings** (`read: "Read"`, `resultType: "LAB" | "IMAGING"`,
  `abnormalFlagCategoryValue: "Unknown"`, `groupBy: "ORDER"`), and components
  carry `numericValue` plus numeric `referenceRange` bounds.
- **`GetMultipleHistoricalResultComponents` returns a MAP** keyed by component
  id, plus `orderedComponentIDs`/`reportID`.
- **Every `/api/*` POST requires a `__RequestVerificationToken` header.** A
  token-less POST is rejected before authentication (the FiveHundred dance on
  November 2025, a bare 500 on August 2025) — even unauthenticated. Only
  token-carrying requests fall through to the login redirect that
  `makeAuthenticatedRequest`'s expiry detection relies on. The fake's own page
  scripts attach the token through a shared `fetch` wrapper (`html/assets/csrf-fetch.js`).
- **Unknown `/api/*` paths are errors** (FourOhFour dance / bare 500), never a
  generic token page.
- **`SendMedicalAdviceRequest` silently DISCARDS a body over 500 characters.**
  Not a 4xx and not an error body: HTTP 200 whose entire payload is `""` where
  the conversation id belongs, and no conversation is created. 500 characters
  is accepted and comes back with a real id; 501 is swallowed. Bisected on a
  live instance (2026-08-28, ASCII); the counting rule for non-ASCII bodies is
  unverified, so the fake counts characters. This is why
  `scrapers/myChart/chart/messages/sendMessage.ts` refuses an over-limit body
  up front and never reports success without a conversation id — a caller that
  reads "200 means sent" tells a patient their message reached their doctor
  when nothing was filed.
- **`SendReply` to a thread closed to replies answers 200 with `""` and files
  nothing.** Observed on one live instance, on a customer-service thread
  (`messageType` `14`) whose `GetConversationDetails` said `replyFlags:
  { canReply: false, cannotReplyReason: 3 }`. Homer's `CONV-004` is that thread;
  every other thread takes replies. The listing carries no reply flags — only
  details does.

## Resetting In-Memory State

Because all state lives in RAM, mutations during a session (sent messages, deleted contacts, TOTP toggles, registered passkeys, etc.) accumulate until the process exits. Two ways to reset without restarting:

- **Browser**: visit [`/reset`](http://localhost:4000/reset) and click the **Reset Fake MyChart RAM** button.
- **HTTP**: `curl -X POST http://localhost:4000/reset` — returns `{"ok":true}`.

Reset clears all sessions, restores the seeded conversations and emergency contacts, returns each user's TOTP to its seed state (off with no secret for homer, on with the seeded secret for marge — any secret minted during a setup is discarded), removes all passkeys and any outstanding passkey login challenge, forgets booked appointments, restores the default mount and proxy-discovery modes, and stops failing any endpoints.

## Running

```bash
cd fake-mychart
bun install
bun run dev    # Development mode → a random port in 4000-5000, printed at startup
```

The dev port is random so several agents/worktrees can each run their own
fake-mychart instead of sharing one instance's RAM. `PORT=4000 bun run dev` pins
it — which is what the examples below, and any suite defaulting to
`localhost:4000`, expect. `bun run fake-mychart` from the repo root is the same
script.

For production builds:
```bash
bun run build
bun run start  # Production mode → http://localhost:4000
```

## Using It From Another Project

This package is published to npm, so a project that depends on `mychart-cli` can
start a real MyChart in its own test suite instead of writing a mock of the parts
of the library it uses. A mock encodes what its author believes the library does;
this server encodes what MyChart does.

```bash
npm install --save-dev fake-mychart
```

```ts
import { startFakeMyChart, type FakeMyChartHandle } from 'fake-mychart';
import { myChartUserPassLogin, complete2faFlow } from 'mychart-cli';

let srv: FakeMyChartHandle;

beforeAll(async () => { srv = await startFakeMyChart(); });   // ~0.5s, free port
afterAll(async () => { await srv.close(); });
beforeEach(async () => { await srv.reset(); });

it('survives the two-step 2FA handoff', async () => {
  const pending = await myChartUserPassLogin({
    hostname: srv.host,          // '127.0.0.1:<port>' — no certificate, so
    protocol: 'http',            // 'http' is required
    user: 'marge',
    pass: 'donuts123',
  });
  if (pending.state !== 'need_2fa') throw new Error(`expected 2FA, got ${pending.state}`);

  // The code is minted server-side and delivered out of band, exactly as a real
  // instance texts it. Read it back from the outbox.
  const delivered = await srv.outbox('marge');
  const session = await complete2faFlow({
    mychartRequest: pending.mychartRequest,
    code: delivered[0]!.code,
  });
  expect(session.state).toBe('logged_in');
});
```

`startFakeMyChart({ port?, logs?, timeoutMs? })` spawns the prebuilt server as a
child process and resolves once it answers `/api/health`. With no `port` it takes
a free one, so test files can run in parallel. The handle carries:

| Member | What it does |
|---|---|
| `url` / `host` / `port` | `http://127.0.0.1:<port>`, `127.0.0.1:<port>`, the number |
| `reset()` | `POST /reset` — back to seed state. Call it between tests; all state is global to the server |
| `mode(knobs)` | `POST /mode` — any test knob in [Deployment Shape and Discovery Modes](#deployment-shape-and-discovery-modes), e.g. `{ mode: 'root' }`, `{ requireTerms: true }`, `{ failingEndpoints: [...] }`. Returns the new mode |
| `outbox(username)` | Every 2FA code the server has "sent" that user since the last reset |
| `close()` | Stops the process. Idempotent |

What you get to test against, and where it is documented here:

- **`homer` / `donuts123`** — signs in with no 2FA, and has family members on his
  account (Bart, Lisa, Maggie, plus Lisa's record at a second organization) for
  the proxy/active-patient rules in
  [Proxy (Multi-Patient) Records](#proxy-multi-patient-records). 30+ chart
  categories, listed under [Patient Data](#patient-data-homer-jay-simpson).
- **`marge` / `donuts123`** — always needs 2FA. Accepts the delivered code from
  `outbox()`, the fixed `123456`, or a live TOTP code for her seeded secret
  `JBSWY3DPEHPK3PXP`. See [Credentials](#credentials) and
  [the outbox](#the-outbox-codes-the-fake-sends).
- **Unhappy paths** — a wrong password answers `invalid_login`; `mode()` turns on
  Terms & Conditions, flips the mount shape, fails named endpoints and delays
  responses.
- **Passkeys** — registration, listing, deletion, the signature-counter rule,
  and a real WebAuthn assertion check at sign-in: challenge, origin, `rpIdHash`
  and signature against the registered key, so a client's signing code is
  genuinely exercised. See
  [Passkey assertions are cryptographically verified](#passkey-assertions-are-cryptographically-verified)
  for the one thing that is still unmodelled — how a real instance *reports* a
  bad assertion.

Two things the package deliberately does not hide: the server is a separate
process (so `close()` really disposes of its RAM), and its state is global (so
`reset()` is not optional). The tarball carries a prebuilt Next server, which is
why installing it pulls `next` and `react` as dependencies.

**Publishing it.** `npm publish` from this directory is the whole release:
`prepack` copies the repo's `LICENSE` in, runs `next build`, drops `.next/cache`,
and builds `dist/launcher.mjs` plus its types — those from `tsconfig.launcher.json`
rather than `tsconfig.json`, which is Next's: it is `noEmit`, it covers the whole
app, and the launcher is plain Node glue with no Next types in it. All three of
those outputs are gitignored
— the repo keeps one copy of the licence and no build output, and the tarball
gets its own. The `files` list decides the contents, and
`tests/fake-mychart-publishable.unit.test.ts` fails the build if a fixture
directory the server reads at runtime is added without being listed there.

## Connecting Scrapers

Pass `protocol: 'http'` to `MyChartRequest` or `myChartUserPassLogin`:

```ts
import { myChartUserPassLogin } from './scrapers/myChart/login'

const result = await myChartUserPassLogin({
  hostname: 'localhost:4000',
  user: 'homer',
  pass: 'donuts123',
  protocol: 'http',
})
// result.state === 'logged_in'
```

Or via the CLI:
```bash
bun run cli mychart --host localhost:4000 --user homer --pass donuts123 --no-cache --protocol http
```

## Architecture

```
fake-mychart/
  src/
    app/
      route.ts                    # GET / → 302 to /MyChart/ (firstPathPart discovery)
      [...path]/
        route.ts                  # Root-mounted instances — same handlers, no prefix
      MyChart/
        [[...path]]/
          route.ts                # Catch-all: the mount guard, the session and
                                  #   antiforgery gates, then a table lookup
    handlers/                     # One module per capability domain
      index.ts                    #   the route registry — every path we answer
      types.ts                    #   the dispatcher: exact routes, then patterns
      respond.ts, guards.ts,      #   the plumbing every handler shares
        records.ts
      medications.ts, labs.ts, …  #   named after scrapers/myChart/chart/<name>
    data/
      homer.ts                    # All Homer Simpson fake data (~800 lines)
    lib/
      session.ts                  # In-memory session store (Map + 30-min TTL)
      csrf.ts                     # Fake CSRF token generation
      html/                       # HTML page templates for cheerio-parsed pages
        index.ts                  #   barrel — the only import the route needs
        layout.ts                 #   portal shell, sidebar nav, mount prefix
        auth.ts, health.ts, …     #   pages, grouped the way the sidebar is
        assets/                   #   the portal CSS and each page's inline JS,
                                  #   as real .css/.js files read off disk
```

### Key design decisions

- **One catch-all route, many handler modules** — Next's file-based routing can't express this
  surface: the same routes are served from two mount points switched at runtime (`/MyChart/*` and
  the domain root), matching is case-insensitive the way ASP.NET's is, and a fifth of the paths are
  prefix matches. So `MyChart/[[...path]]/route.ts` stays the single entry point and owns only what
  every path shares — the mount guard, the session and antiforgery gates, the header rewrite — and
  dispatches through the tables in `src/handlers/`.
- **A handler module per capability domain** — each is named after the scraper folder it stands in
  for (`scrapers/myChart/chart/<name>`), so a capability's two halves are one file apart. Adding one
  means adding a module and a line in `handlers/index.ts`, never editing a shared if-chain — which
  is what used to make every parallel branch conflict on the same file.
- **Exact routes beat pattern routes** — `billing/details` is a page and `billing/details/GetVisits`
  is its data endpoint, so the lookup checks whole paths before prefixes. Registering the same path
  twice throws at startup rather than leaving the second one silently unreachable.
- **All state in RAM** — Sessions, conversations, and any mutations (sending messages, deleting threads) live in memory. Restarting the server resets everything to the Homer Simpson seed data.
- **No HTTPS** — The fake server runs plain HTTP only. Scrapers pass `protocol: 'http'` to connect.
- **Fake CSRF tokens** — Every HTML page includes a `__RequestVerificationToken` hidden input. The server generates tokens but never validates them, matching how scrapers interact with real MyChart.

## Patient Data: Homer Jay Simpson

All fake data is shaped to exactly match the JSON/HTML structures that the scrapers parse. The patient:

| Field | Value |
|-------|-------|
| Name | Homer Jay Simpson |
| DOB | 05/12/1956 |
| Age | 69 |
| MRN | 742 |
| PCP | Dr. Julius Hibbert, MD |
| Blood Type | O+ |
| Height | 6'0" |
| Weight | 260 lbs |

### Data categories implemented

| Category | Scraper | Key Data |
|----------|---------|----------|
| **Profile** | `profile.ts` | Name, DOB, MRN, PCP, email |
| **Health Summary** | `healthSummary.ts` | Age, blood type, vitals overview |
| **Medications** | `medications.ts` | Duff Beer Extract 500mg, Donut Supplement, Lisinopril, Atorvastatin — each carries a `medicationKey` (`FAKE-MED-KEY-001`…`004`, and `101`/`102` for the kids), because real MyChart returns one and refill-by-name resolves the key from this list |
| **Allergies** | `allergies.ts` | Vegetables (Severe), Exercise (Moderate) |
| **Health Issues** | `healthIssues.ts` | Obesity, Hypertension, Hypercholesterolemia, Radiation exposure |
| **Immunizations** | `immunizations.ts` | Flu, Tdap, COVID-19, Hep B |
| **Vitals** | `vitals.ts` | BP 145/95, HR 88, Weight 260 lbs with history |
| **Care Team** | `careTeam.ts` | Dr. Julius Hibbert (PCP), Dr. Nick Riviera (Surgery), the health plan itself as a `Payer` entry and a provider whose `Relation` is `null` — both cases real instances send — plus Dr. Marvin Monroe as an outside provider from `LoadExternal`. `providerBios` answers `/api/Providers/GetProviderBioPrivate` for the three clinicians (NPI in plain digits, as the one captured instance serves it); any other id is that instance's 500 |
| **Insurance** | `insurance.ts` | Springfield Nuclear Power Plant Employee Health Plan |
| **Emergency Contacts** | `emergencyContacts.ts` | Marge Simpson (Spouse), Barney Gumble (Friend) |
| **Notification Preferences** | `notificationPreferences.ts` | Six groups, email and push only (Homer never agreed to texts), one LockedOn topic, sub-options on two topics. The fixture is a readable tree; the handler normalises it into the id-keyed maps real `GetPreferences` sends, and a unit test holds that output to the captured skeleton |
| **Account Settings** | `accountSettings.ts` | Paperless billing signed up, results-release never chosen, no text consent, Care Everywhere opted in. `twoFactorTOTPOn` reads the session user's live TOTP state |
| **Medical History** | `medicalHistory.ts` | Diagnoses, surgeries (triple bypass, crayon removal), family history |
| **Lab Results** | `labResults.ts` | CMP, Lipid Panel, CBC — cholesterol and triglycerides high |
| **Visits** | `visits.ts` | Upcoming: annual physical (`CanReschedule`). Past: ER donut incident, radiation screening. Anything booked or moved through `Scheduling/*` shows up here, and anything cancelled through `Visits/Cancel/*` leaves |
| **Scheduling** | `scheduling.ts` | Dr. Hibbert at Springfield General, bookable online for a follow-up (behind a decision tree that completes without a question), a video visit and an annual physical. See [Self-Scheduling](#self-scheduling-mutable-state) |
| **Messages** | `conversations.ts` | Threads with Dr. Hibbert (weight mgmt), Dr. Nick (discount surgery, with a PDF and a PNG attached to one message), an 8-message back-pain thread that spans pages, and 48 appointment reminders so the inbox itself spans pages |
| **Billing** | `bills.ts` | Multiple billing accounts with charges |
| **Letters** | `letters.ts` | After-visit summaries from Dr. Hibbert |
| **Goals** | `goals.ts` | Lose 50 lbs (care team), eat one vegetable/week (patient) |
| **Referrals** | `referrals.ts` | Cardiology referral to Dr. Nick |
| **Preventive Care** | `preventiveCare.ts` | Three health-maintenance topics: overdue, not due, satisfied |
| **Documents** | `documents.ts` | After Visit Summary, Lab Results Report |
| **Questionnaires** | `questionnaires.ts` | Assigned: Annual Health Risk Assessment (due). Optional: Mood and Wellbeing Check-In |
| **Care Journeys** | `careJourneys.ts` | Weight Management Program |
| **Activity Feed** | `activityFeed.ts` | New lab results, appointment reminders |
| **Education Materials** | `educationMaterials.ts` | Heart Health, Managing Cholesterol |
| **EHI Export** | `ehiExport.ts` | Full Health Record template |
| **Upcoming Orders** | `upcomingOrders.ts` | Lipid Panel, HbA1c |
| **Linked Accounts** | `linkedAccounts.ts` | Shelbyville Medical Center |

## Self-Scheduling (Mutable State)

The signed-in "Schedule an Appointment" exchange, as captured on one instance (December 2026),
for `scrapers/myChart/chart/scheduling`: `GET /Scheduling` for the token, then
`Scheduling/GetSchedulingWorkflowData` → `DecisionTrees/DecisionTree/NextStep` →
`Scheduling/EvaluateQuestionnaireAnswers` → `Scheduling/GetSlots` → `ReserveAppointment` →
`ReviewAppointment` → `ScheduleAppointment`. Responses are conformed to skeletons from that capture
(`schedulingWorkflowData`, `schedulingGetSlots`, …, in `realShapes.ts`).

- **Openings** are generated, not stored: Tuesdays and Thursdays at six clinic times, none in the
  next three weeks, up to `WorkflowSettings.ToDaysOffset` (180 days), less anything on the record's
  calendar. The clinic's zone is the fixture's `America/New_York`.
- **`GetSlots` pages by weekly window**, as captured: the first 7-day window with openings on or
  after where the call starts, one slot per `Solution`, `ContinueInfo` naming that window.
- **Every reserve, review and schedule answer carries the generic "Oops" error block**, on success
  too, as the capture did. `ReviewAppointment` asks for comments (`AreCommentsRequired: true`).
- **A booking lands in Upcoming Visits**, and the slot stops being offered. **A reschedule**
  (`?workflow=reschedule&csn=…`, then workflow type 6 with the original's `Dat` as `RescheduleDat`)
  books the new time under a new CSN and takes the original off the list. Only a visit with
  `CanReschedule` opens the workflow.
- **A cancellation** is the legacy cancel page, `GET /Visits/Cancel?csn=…`, which hands its data to
  `CancelAppointmentDirectController` inline (conformed to `cancelAppointmentPage`: no reasons,
  comments allowed, no linked appointments, as captured), then `POST
  /Visits/Cancel/CancelAppointmentDirect` with the visit's `Dat` in `datList`, answered
  `{ Success: true, DepartmentPhone: null, Error: null }`. The visit leaves Upcoming Visits and its
  time is offered again. This fake's `Dat` is a day number two visits can share, where a real one is
  encrypted and unique, so the POST is matched to the visit whose cancel page was opened last.
- Bookings and cancellations are per record, kept in `state.schedulingByRecord`, and `/reset` clears them.

Not captured, so modelled as the nearest thing that was: a slot that is no longer open answers
`IsSuccess: false`, an unknown hold `Success: false`, a CSN the workflow won't open for the error
surface, and running past the booking horizon the anonymous search's `IsStopSearch`. A cancel page
for a CSN that is not upcoming answers the error surface, and a cancel whose `Dat` does not match
`Success: false`.
`ScheduleAppointment` does not enforce the comments review asked for — the page never lets you
try, so what a real instance does is unknown.

## Messaging (Mutable State)

Messages are fully interactive. You can:

- **List conversations** — returns seed data plus any new messages sent this session, 50 threads per page newest-first (`localLoadParams.loadStartInstantISO` from the previous page's `oldestLoadedInstantISO` asks for the next), inlining only the newest five messages of each thread
- **Read conversation threads** — `getconversationdetails` for the subject, the name maps and the newest page, then `getconversationmessages` to page backwards through anything older
- **Download an attachment** — `getdocumentdetailslegacy` for the link, then the `Documents/ViewDocument/Download` GET for the bytes (see *Attachments* below)
- **Send a new message** — goes through the full compose flow (get topics → get recipients → get compose ID → send). The new conversation appears in subsequent list calls — unless the body is over 500 characters, which is silently dropped (see the behavioral contract above).
- **Reply to a message** — appends to an existing conversation thread, except `CONV-004`, which is closed to replies (see the behavioral contract above)
- **Delete a conversation** — removes it from the in-memory list

All mutations persist in RAM until the server restarts.

### A message body is HTML, never a bare string

Real MyChart never stores or returns the text a patient typed. Every body comes
back from `GetConversationList` wrapped in Epic's formatter markup — a
`div.fmtConv`, one `<div data-paragraph="N">` per paragraph, the words inside an
inline-styled `<span>`, `&nbsp;` for a blank line, and `\r\n` between the
paragraph divs. Nine characters of message carry roughly 200 bytes of it.

`src/lib/messageBody.ts` produces exactly that, and both the seeded threads and
anything sent or replied through the fake go through it — so a body posted as
text does not read back as the string that was posted. Undoing it is the
processor's job (`bodyText` in `conversations.processor.ts`), and a fixture that
skipped the wrapper would let a regression there pass the whole suite.

### Reading one thread

Both single-conversation endpoints key the thread on `id`. `conversationId` — the
name the *mutating* endpoints (`sendreply`, `deleteconversation`) use — is not
accepted, and neither is an id for a thread this record doesn't have: both come
back as HTTP 500 `{"Message":"An error has occurred."}`, exactly as observed on
two live instances.

```
1. POST /api/conversations/getconversationdetails  { id, maxReadMessages? }
     → subject, totalMessages, users / viewers name maps, newest page of messages,
       hasMoreMessages
2. POST /api/conversations/getconversationmessages { id, startInstantISO?, maxReadMessages? }
     → the newest maxReadMessages messages STRICTLY OLDER than startInstantISO,
       oldest-first, plus hasMoreMessages. Repeat with the oldest message's
       deliveryInstantISO until it clears.
```

`maxReadMessages` is the page size and defaults to 5 — the same five the listing
inlines. It is uncapped at the top end, so one large request really does return
a whole thread; 0 legitimately means "none", and a negative or absent value
falls back to the default.

`author.displayName` is empty on every message, on real instances and here
alike. A sender's name comes from `viewers[wprKey]` for patient-side authors and
from `userOverrideNames[empKey] || users[empKey]` for staff.

### The DCS blob store: attachments and documents

Epic serves message attachments and Document Center documents from one
`dcsId` space and one download route, and so does this fake — the handlers live
in `handlers/documents.ts` and resolve an id against both producers.

One seeded message carries two attachments — a one-page PDF and a 1×1 PNG, real
files, so a client checking magic bytes gets a real answer. The thread endpoints
list them as a live instance does (`type: 2`, upper-case `fileExtension`, no
organization, no community link) and never carry bytes. Four of the seeded
documents have files behind them in `homer.documentFiles` (PDF, JPG, TIF, and an
e-signed HTML one, because `text/html` is a real document type here); the rest
have none, which models the document MyChart holds but will not release —
`downloadUrl` and `token` both empty and a `previewUrl` that streams nothing,
1 of 42 on the captured account. That is a different answer from the `null` an
unknown id gets, and clients have to tell them apart.

The download is the portal's own two-step, held to the field set captured on
live instances:

```
1. POST /api/documents/viewer/getdocumentdetailslegacy { dcsId, fileExtension, organizationId, useOldMobileLink }
     → { downloadUrl, previewUrl, mimeType, allowPreview, displayName, fileDescription, … }
     An unknown or empty dcsId answers 200 and a literal JSON `null`; the
     fileExtension posted is ignored (measured five ways on one account:
     correct, empty, omitted, wrong and absent all returned the same file).
     `getdocumentdetails` is the same with a `DownloadOrStream` link and
     `legacyEncryption: false`; the Document Center uses that one, attachments
     the legacy one, and both stream identical bytes.
2. GET /Documents/ViewDocument/Download?dcsid=…&displayName=…&dcsExt=…
     → the bytes, with Content-Type, Content-Length and
       Content-Disposition: attachment; filename="…".
     An unknown dcsid answers 200 with NO body and NO Content-Type — not a 404.
```

Both lookups are scoped to the record the session is in, so a proxy record
cannot fetch the account holder's document by id. The bytes live in
`homer.messageAttachmentFiles` and `homer.documentFiles`, apart from the
conversation and document fixtures, so `conformToShape` never serves them as
list fields.

### Message flow (what the scraper does)

```
1. POST /api/medicaladvicerequests/getsubtopics        → list of topics
2. POST /api/medicaladvicerequests/getmedicaladvicerequestrecipients → list of providers
3. POST /api/medicaladvicerequests/getviewers           → viewer permissions
4. POST /api/conversations/getcomposeid                 → compose session ID
5. POST /api/medicaladvicerequests/sendmedicaladvicerequest → send the message
6. POST /api/conversations/removecomposeid              → cleanup
```

## Login Flow

The fake server replicates the exact login flow that `scrapers/myChart/auth/login.ts` expects:

```
1. GET /                                    → 302 to /MyChart/ (firstPathPart = "MyChart")
2. GET /MyChart/Authentication/Login        → HTML with __RequestVerificationToken, the core-4-header build bundle + loginpagecontroller.min.js
3. GET /MyChart/loginpagecontroller.min.js  → JS with Credentials:{Username:""} pattern
4. POST /MyChart/Authentication/Login/DoLogin → checks creds, returns:
   - Success: HTML containing "md_home_index"
   - Need 2FA: HTML containing "secondaryvalidationcontroller"
   - Failed: HTML containing "login failed"
5. (If 2FA) POST /MyChart/Authentication/SecondaryValidation/Validate → accepts code "123456"
6. GET /MyChart/inside.asp                  → confirms session
```

### Session management

- Login sets a `MyChartSession=<uuid>` cookie
- `GET /MyChart/Home` returns 200 if session valid, 302 to login if not
- **The entire post-login surface enforces the session the way real MyChart
  does** — every page AND every `api/*` JSON endpoint answers an expired or
  missing session with a 302 to `/Authentication/Login` (which a
  redirect-following client experiences as a 200 HTML login page). Only
  `Authentication/*` (the login flow itself), the root/`DefaultAsp` discovery
  hops, and the keepalive endpoints stay open.
- `Home/KeepAlive` and `keepalive.asp` answer `"1"` for a live session and
  `"0"` without one, matching the contract MyChart's own JS relies on.
- `POST /api/invalidate-sessions` (test-only, outside the mount) deletes every
  session — how tests simulate mid-scrape expiry.
- Sessions expire after 30 minutes of inactivity
- Keepalive endpoint at `/MyChart/Home/KeepAlive` returns `"1"`

## eUnity / Imaging Viewer

The fake server includes a stub eUnity imaging viewer co-located on the same host so the full CLO download pipeline (SAML chain → AMF3 session init → CLO wrapper + pixel data → JPEG conversion) can be exercised end-to-end without a real Epic deployment.

### Routes (all served from `/e/*` on the same origin)

| Route | Method | Purpose |
|-------|--------|---------|
| `/MyChart/api/test-results/GetWidgetList?groupType=2` | POST | Lists imaging studies (X-ray skull, CT head) |
| `/MyChart/api/test-results/GetDetails?id=...` | POST | Returns study metadata with `reportDetails` — both studies carry the same `reportID` (a report *template* id, as on a real instance) and are told apart by `reportVars.ordId` |
| `/MyChart/api/report-content/LoadReportContent` | POST | Dispatched on `assumedVariables.ordId`, never on `reportID` alone; an unknown order gets the empty report. Returns HTML containing `data-fdi-context` (X-ray study only — see below) |
| `/MyChart/Extensibility/Redirection/FdiData` | POST | Bridge: returns `{url, launchmode, IsFdiPost}` pointing at `/e/saml-sts` |
| `/e/saml-sts` | GET | SAML STS page with auto-submit form (mimics real STS) |
| `/e/saml-acs` | POST | SAML ACS that 302-redirects to the eUnity viewer |
| `/e/viewer` | GET | Viewer HTML; sets `JSESSIONID` cookie and embeds study params |
| `/e/AmfServicesServlet` | POST | AMF3 `getStudyListMeta` response in the structure observed on a real eUnity instance: `AmfServicesMessage → AmfServicesResponse → StudyListResponse` (externalizable) → `studyList` → `Study → Series → Image` typed objects, each `Series` carrying a `frameOfReferenceUID`. Required before `CustomImageServlet` returns image bytes. Built with the shared AMF3 writer (`shared/amf3Writer.ts`). |
| `/e/CustomImageServlet` | POST | Returns CLO data (`requestType=CLOWRAPPER` or `CLOPIXEL`) with real content types (`application/clowrapper` / `application/clopixel`). `CLOWRAPPER` is keyed per `(seriesUID, objectUID)` like a real server: multi-slice series answer a per-instance wrapper carrying that slice's `calibration.orientation.positionPatient` (synthesized at startup by `src/lib/cloWrapper.ts` from `slicePositions` in `src/data/homer.ts`, encoded by the shared `shared/cloWrapper.ts`), which is what lets clients sort slices into anatomical order. Other series share one pre-generated wrapper per series. |

The two imaging studies deliberately advertise their viewer differently, matching the two shapes seen on real instances: the X-ray's report HTML embeds `data-fdi-context`, while the CT result carries a structured `fdiLink.redirectUrl` (`/Extensibility/Redirection/FdiRedirection?fdi=…&ord=…`) and its report HTML has no fdi markup at all — the Mass General Brigham shape. Both scraper discovery paths stay covered.

### CLO image data

Pre-generated CLO files for each Homer study live in `src/data/clo-images/`:

- **X-ray skull** — `skull_ap_*.clo`, `skull_lateral_*.clo`
- **CT head** — `checkerboard_512x512_*.clo`, `circle_512x512_*.clo`, `gradient_h_512x512_*.clo`, `gradient_v_512x512_*.clo`, `diagonal_510x510_*.clo` (one per series/instance), and `checkerboard_8bit_512x512_*.clo` — an 8-bit image in eUnity's single-plane layout (no MSB blocks, overflow bits at bit 8)

Each image is a wrapper + pixel pair. The pixel encoder lives at
`scrapers/myChart/clo-image-parser/generate_clo.ts` if you need to add more synthetic test
patterns; the wrapper half is `shared/cloWrapper.ts`, the same encoder this server uses at runtime,
so a committed fixture and a synthesized wrapper can't disagree about the format.

The CT study's multi-slice series (`AXIAL`, `BONE RECON`) carry per-slice patient positions (`slicePositions` in `src/data/homer.ts`) — the AXIAL z values run *descending* against instance number on purpose, so anatomical order is the reverse of download order and a client that skips position sorting is observably wrong. `SCOUT` keeps a position-free wrapper, covering projection images.

### SeriesSelector pseudo-instances

Real eUnity servers emit a `SeriesSelector` pseudo-series at the head of a CT
study's instance list — a viewer UI construct that appears in the AMF metadata
like a real series (its UID derived from the study UID, three instances) but
answers every `CustomImageServlet` request with HTTP 200 and a 226-byte
`application/cloerror` payload (`CLOERROR#Z##` magic + zlib-deflated message).
The CT study reproduces that shape (marked `cloError: true` in
`src/data/homer.ts`), so clients are forced to handle a study whose first
instances carry no image data: the junk must be skipped, never returned as an
image and never allowed to turn the download into an empty result. The X-ray
study stays clean so both shapes are covered.

### Origin handling

`FdiData`, `/e/saml-sts`, and `/e/saml-acs` build SAML/viewer URLs from the inbound `Host` header (not `request.url`) because Next.js normalizes `request.url` to the bind address. This makes the URLs reachable from any caller — the host (`localhost:4000`), another container in the same Docker network (`fake-mychart:3000`), or a custom Compose alias.

### Coverage in CI

`clients/shared/mcp-server/imaging/__tests__/encode.unit.test.ts` exercises the CLO fixtures directly, and the `integration` CI job runs every `*.integration.test.ts` in the repo — the scraper suites, the desktop extension and clients/npm-package included — against a live instance of this server.

## The mychart.org Directory

One of the surfaces in here that is not a portal endpoint: `GET /cached-api/help/organizations/`, the list of
every MyChart instance in the world. It lives on `mychart.org` rather than on an instance, and it is
where every client's instance list comes from — so the fake serves it too, and the mobile app can
point its first-boot refresh at localhost instead of Epic.

- `?includeOrganizations=1` is required for the `organizations` key to appear at all, exactly as on
  the real endpoint. Without it you get the country/state dictionaries and nothing else.
- `loginUrl` points back at this server, in its current mount mode, so an entry can be picked out of
  the directory and logged in to. It is built from the `Host` header, not from `request.url` — under
  `docker-compose.ci.yaml` this server listens on 3000 and is published on 4000, and a login URL
  naming the inside address is a portal the client that just read the directory cannot reach.
- **Logos are served here too, so nothing reaches Epic.** A logo record is an `imageId` and a
  `fileName`, never a URL — the client resolves it against a media base. This server mirrors both of
  Epic's media paths and answers them with the checked-in placeholder images in
  `src/data/directory-logos/`:

  | Path | Stands in for |
  | --- | --- |
  | `/mychartdotorg/directus/<subArea>/<imageId>/<fileName>` | an organization's own logo |
  | `/mychartdotorg/site/<locale>/images/login/default.png` | the generic logo |
  | `/mychartdotorg/site/<locale>/images/login/custom/<name>.png` | the hand-placed logos (Mayo, Kaiser, …) |

  Point a client at both halves and it never leaves this origin:

  ```ts
  fetchMyChartDirectory({
    directoryUrl: `${base}/cached-api/help/organizations/?locale=en-us&includeOrganizations=1`,
    mediaBase: `${base}/mychartdotorg`,
  })
  ```

  An unknown image 404s rather than falling back to a placeholder — "this logo doesn't exist" is a
  case every client has to handle, and a fake that always answers leaves it untested.

  The two images are 240×88 PNGs (a cross and a wordmark bar on teal / grey), at roughly the aspect
  ratio Epic's real logos use so a picker row lays out the same. They are not anyone's real
  branding, and no hospital's trademark belongs in this repo.

## The NPI Registry

The other one: `GET /npiregistry/api/`, standing in for CMS's public provider
directory at `npiregistry.cms.hhs.gov/api/`. `scrapers/npi/` reads it, and without a fake, testing
that scraper over a socket means querying CMS about real, named clinicians on every CI run. The
path mirrors the real host's, so a client pointed here with `apiUrl` sends the request it would
send CMS:

```ts
fetchNpiLookupRaw('1234567893', { apiUrl: `${base}/npiregistry/api/` })
```

The behaviors it copies are the ones the scraper depends on, all observed on the live API
(version 2.1) and tabulated in `scrapers/npi/README.md`:

- **A refusal is HTTP 200 carrying an `Errors` array**, never a 4xx. This is the one to get right: a
  client that treats non-2xx as the failure path reads a refused query as a *successful empty
  search*, and tells a patient their doctor is not in the registry.
- **`state` and `enumeration_type` are refused on their own**; every other criterion may stand
  alone, and no criteria at all is refused too.
- **A trailing `*` needs two leading characters** — `Jo*` searches, `J*` is refused.
- **`limit` is clamped silently** to 200, and `0` becomes the default 10. **`skip` past 1000 is
  refused**, which is what caps a query at 1,200 results.
- **An unheld but well-formed number answers `result_count: 0`**, not a 404 — the processor renders
  that as `null`.
- **A person's `basic` and an organization's are disjoint key sets.** Not empty — absent. A single
  unioned skeleton would have this server answer questions the live API leaves unanswered, so
  `src/data/npiRegistry.ts` holds one shape for each and the route picks by `enumeration_type`.

Both shapes come from the same live capture as
`scrapers/npi/__tests__/fixtures/npi-search-response.json`, and are applied with `conformToShape`
exactly like `realShapes.ts` — they live beside the fake data rather than in that file because it is
generated from captures of real *MyChart* instances, and regenerating it must not have to know about
CMS.

## The forms Lambda

`POST /fanpierlabs-forms` stands in for the shared `fanpierlabs-forms` Lambda that
`send_feature_request` posts to (`clients/shared/featureRequest.ts`, `endpoint` option). Copied from that
Lambda's handler: a non-JSON body or a missing/malformed `email` answers 400 with `{ error }`;
anything else answers `200 {"ok":true}`. It emails nothing and stores nothing.

## The Pre-Login Surface

What the instance tells anyone with no account, for `scrapers/myChart/prelogin/`. All three are
served as the login shell with the activity's data inlined, the way real instances do it
(`src/lib/html/prelogin.ts`, data in `src/data/prelogin.ts`):

- **Mnemonics** — every pre-login page (the login page included) carries the
  `$$WP.Strings.addMnemonic("@MYCHART@…@", …)` block: `ORGNAME`, `APPTITLE`, `ABSOLUTEURL` (the
  current mount), `HELPDESKPHONE`, `SCHEDULINGPHONE`, `BILLINGPHONE` (Epic's `(555) 555-5555`
  placeholder, as most real instances leave it), `HELPEMAIL` (the `DoNotUse` placeholder).
- **`GET /OpenScheduling`** — the "Find a Doctor" shell with an antiforgery token. Its data calls are
  the only session-less POSTs outside `Authentication/*`: `Scheduling/Anonymous/GetSchedulingWorkflowData`
  (form-encoded `schedulingParameters[workflow]=NewProvider`) and `Scheduling/Anonymous/GetSpecialtyData`
  (`SpecialtyId=…`). Both need the token header, and a wrong payload gets the release's error surface
  (`aspNetFailure`), exactly as observed live. Conformed to `anonymousSchedulingWorkflowData` /
  `anonymousSpecialtyData`; the newer build's `SpecialtySearchTerms` and `UseLegacyQuestionnaires`
  ride on the `November 2025` knob (`withNewerSchedulingFields`).
- **`GET /GuestEstimates`** → 302 → `SelectServiceArea` (inlines `$$WP.Estimates.OtherSAs`) →
  `SelectLocation?svcArea=…` (inlines `var model = {…, HasCompletedCaptcha: false}`) for an area that
  groups by location; an area that doesn't bounces to `AcceptDisclaimer`, which — like the real
  reCAPTCHA-gated step — is not implemented.

## What's NOT Implemented

### How a real instance refuses a passkey assertion

Assertions are verified — challenge, origin, `rpIdHash` and signature, see
[Passkey assertions are cryptographically verified](#passkey-assertions-are-cryptographically-verified).
What is **not** modelled is what a real instance *says* when one fails: no probe
has ever sent a live instance a bad signature to find out, so every refusal here
answers the same `login failed` page a replayed counter gets. A client can learn
from this server that Epic refuses a bad assertion, never how Epic reports it.

### Draft Persistence

Message draft endpoints (`savereplydraft`, `savemedicaladvicerequestdraft`) return success but don't actually persist — drafts are discarded. This doesn't affect normal message sending.

## CI Integration

The GitHub Actions workflow (`.github/workflows/checks.yml`) has a `fake-mychart` job that:

1. Builds the fake server (`bun run build`)
2. Starts it in the background (`bun run start &`)
3. Polls until the server responds with 302 on `GET /`
4. Runs every `*.integration.test.ts` against it (`bun run test:integration`)

```bash
# Run locally
cd fake-mychart && bun run build && bun run start &
# Wait for server...
bun run test:integration
```

## Adding New Endpoints

**Fidelity rule — the fake MUST behave EXACTLY like real MyChart.** It is a faithful stand-in, not a
convenience mock. Replicate the real API's response shapes, field names and casing, pagination (page
sizes, `HasMoreData`/`SerializedIndex` continuation), status codes, and server-side enforcement rules
(e.g. WebAuthn signature-counter monotonicity) precisely as observed on a real instance. Never
simplify a contract just to make a test easier — if real MyChart returns 10 results per page, the
fake returns 10, and the fixture is sized around that. When you discover how a real endpoint
behaves, update the fake to match it exactly.

To add a new endpoint:

1. Add fake data to `src/data/homer.ts`
2. Add the handler to the module for its domain under `src/handlers/` (create one named after the
   scraper folder if it's a new domain, and register it in `src/handlers/index.ts`)
3. If it's an HTML page parsed by cheerio, add a template under `src/lib/html/` (markup in
   the `.ts` module, any page JS as a file in `html/assets/`, `{{MP}}` for the mount prefix)
4. Add a test case in `scrapers/myChart/__tests__/fake-mychart/fake-mychart.integration.test.ts`
