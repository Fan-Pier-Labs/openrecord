# `insurance`

The patient's own insurance coverages, kept in MyChart's five workflow buckets.

| | |
| --- | --- |
| **Capabilities** | `get_insurance` (read) |
| **Source** | [`insurance.ts`](insurance.ts) · [`insurance.processor.ts`](insurance.processor.ts) |
| **Activity** | Legacy jQuery `/Insurance` |

For the **organization's** payer catalogue — which payers this hospital accepts — see the
sibling [`../insurancePayers/`](../insurancePayers/).

## Endpoints

| Request | Body | Purpose |
| --- | --- | --- |
| `GET /Insurance` | — | antiforgery token only (see below) |
| `POST /Insurance/Coverages/GetCoverages` | `isStandAlone=true&encounterCsn=&encounterDepartmentId=&encounterDTE=` (form-encoded) | the coverages |
| `POST /Insurance/Coverages/GetStandaloneCoverages` | `encounterCsn=&encounterDepartmentId=&encounterDTE=` (form-encoded) | the coverages, only when `GetCoverages` answered every list `null` |

The four form fields are `$$WP.Insurance.CoveragesController._loadCoverages`' own.
`isStandAlone` is true on the standalone Insurance activity; the three `encounter*` fields
carry pre-visit verification context when the same component runs inside eCheck-In, and are
empty here exactly as the standalone page sends them.

**Two live instances answer `GetCoverages` with all five lists `null`** (and `Settings: null`),
an envelope that says nothing about coverage. Their Insurance page's controller
(`bundles/insurance-controllers`) does not call `GetCoverages` at all: `_loadCoverages` posts
`GetStandaloneCoverages` on the standalone page (`GetEmbeddedCoverages` inside a visit) with
the three `encounter*` fields. Asked that, both answered the same envelope with real arrays and
the same 35-field coverage element — 7 and 1 active coverages. The scraper still asks
`GetCoverages` first, because that is what the four earlier captures answered, and asks
`GetStandaloneCoverages` only on the all-`null` answer; whether the earlier instances serve
`GetStandaloneCoverages` too is unverified.

## Notes and research

- **`GET /Insurance` contains no insurance.** Its entire body is:

  ```html
  <div class="section"><div class="content">
    <div id="coverages-list"></div>
  </div></div>
  ```

  `$$WP.Insurance.CoveragesController` (in `bundles/insurance-controllers`) fills it over
  AJAX. There is nothing on the page to scrape — no `.coverage-card`, `.plan-name` or
  `.member-id` selector exists anywhere in Epic's markup — so the page is fetched only for
  its token, and recorded as `purpose: 'token'` so `raw` unwraps to the payload rather than
  to a page of markup ([#409](https://github.com/Fan-Pier-Labs/openrecord/pull/409)).
- **The five buckets stay apart.** `ActiveCoverages`, `CoveragesPendingSubmission`,
  `CoveragesPendingDeletion`, `CoveragesInReview`, `CoveragesInVerification` — flattening
  them is how a card that is still being verified reads as billable today. `concise`
  returns one flat list with the `bucket` riding on each coverage.
- **"No coverage" here is an observed answer, not an inference.** Of the four live accounts
  the field set was captured from (three November 2025 instances, one August 2025), one
  genuinely has no coverage on file.
- The processor **throws** rather than reporting "no insurance on file" for a non-2xx, for
  the 200-with-an-empty-body an unrecognized encounter context gets, or for a body carrying
  none of the five lists (an expired session's login page).
- Each coverage passes through **whole**; the mode table names what the captures showed,
  not a filter. Nothing is dropped for being empty on those accounts — none of them had
  uploaded a card, which says nothing about whether `FrontDocument` is ever populated.
- Measured effect of the fix on one account: `raw` went from 14,195 characters of HTML to
  2,002 characters of actual payload.

## Modes: what each mode carries

Part of the processor layer. The rules (never rename a MyChart field, membership by field
name, markup only in `raw`, never invent a shape) and the drop-reason tags used in the
Reasoning column are in [`docs/processor-layer-proposal.md`](../../../../docs/processor-layer-proposal.md);
example output in all four modes is in
[`docs/processor-layer-examples.md`](../../../../docs/processor-layer-examples.md).

Columns: **Field** (MyChart's name, or the derived name), **What it is**,
**Derived** (✓ when the processor computes it from other fields; such a field
is never in `raw`), **Standard / JSON**, **Concise**, **Reasoning** (why the
field is in or out of each of the two).

Fields that share a description and a fate are grouped on one row. A group's
members are all listed so nothing is implied.

## `get_insurance`

`GET /Insurance` for the antiforgery token, then `POST /Insurance/Coverages/GetCoverages`
(form-encoded). The page itself carries no coverage on any real instance — its whole body is
an empty `<div id="coverages-list">` that `$$WP.Insurance.CoveragesController` fills over
AJAX — so the previous page-scraping reader returned an empty list from every real MyChart
whatever the patient's coverage was. Captured on four live instances; the coverage element's
field set was identical on all four.

MyChart splits coverages into five buckets by where they are in the submission workflow, and
they stay apart: a coverage waiting on verification is not one a clinic can bill today.

Each coverage passes through **whole**, with `bucket` added. The table names the keys the
captures showed and what `concise` keeps; it is not a filter. Nothing is dropped for being
empty on the captured accounts — none of them had uploaded an insurance card, which says
nothing about whether `FrontDocument` is ever populated.

| Field | What it is | Derived | Standard / JSON | Concise | Reasoning |
| --- | --- | :-: | :-: | :-: | --- |
| `ActiveCoverages[]` | Billable today | — | ✓ | ✓ | The answer to "what insurance do I have". |
| `CoveragesPendingSubmission[]`, `CoveragesPendingDeletion[]`, `CoveragesInReview[]`, `CoveragesInVerification[]` | Mid-workflow | — | ✓ | ✓ | Flattening them into "active" is how a pending card reads as billable. |
| `CoverageName` | The card's display name, usually "payer (plan)" | — | ✓ | ✓ | What the patient sees on the page. |
| `PayorName` | Payer | — | ✓ | ✓ | The other half of what a clinic asks for. |
| `MemberId`, `GroupNumber` | Member and group | — | ✓ | ✓ | What a clinic asks for at the desk. |
| `FormattedEffectiveDate` | MyChart's own formatted start date | — | ✓ | ✓ | Whether the coverage has started. |
| `FormattedEndDate` | End date; empty means open-ended | — | ✓ | — | Detail; `Termed` is the summary. |
| `bucket` | Which of the five lists this coverage came from | ✓ | ✓ | ✓ | Derived. Concise is one flat list, so the bucket rides on the coverage. |
| `PayorId`, `PlanName` | Payer id, plan under it | — | ✓ | — | Empty on some instances even when a plan exists; detail. |
| `SubscriberId`, `SubscriberName`, `SubscriberIsSelf` | Who holds the policy | — | ✓ | — | Detail, and often not the patient. |
| `MemberName` | Who is covered | — | ✓ | — | Detail. |
| `Future`, `Termed` | Not started / already ended | — | ✓ | — | Detail; the dates say the same thing. |
| `Comments`, `SuspendedText` | Free text the organization attached | — | ✓ | — | Detail. |
| `Status`, `CoverageType`, `CvgCoveredStatus`, `CvgReason` | Numeric codes | — | ✓ | — | Passed through: MyChart labels them nowhere the client can see. |
| *(every other key on the element)* | Whatever else MyChart sent | — | ✓ | — | The coverage passes through whole; the rows above name what the captures showed, not what is allowed through. |
| `hasNoCoverages` | Every bucket empty | ✓ | ✓ | ✓ | Derived. An observed answer — one captured account has no coverage — not an inference from page text. |
| `IsProxyContext` | Serving a family member's record | — | ✓ | — | Context, not coverage. |
| `Settings{}` | What this instance lets the patient do | — | ✓ | — | UI capability flags. |
| `FrontDocument`, `BackDocument`, `IsCoverageDocumentFromPayer` | The insurance card images | — | ✓ | — | Passed through. Null on all four captured accounts because none had uploaded a card — which is not evidence the field is always null. |
| `CoverageFHIRId`, `OrganizationId` | Join keys to anything FHIR-shaped | — | ✓ | — | Passed through. Empty on the captures; still not ours to drop. |
| `SubscriberFirstName`, `SubscriberLastName`, `SubscriberDateOfBirth`, `MemberFirstName`, `MemberLastName`, `MemberDateOfBirth`, `PatientIsSubscriber` | Names and dates of birth split into parts | — | ✓ | — | Passed through. Patient data; the processor does not decide a caller doesn't need it. |
| `Index`, `PbiId` | Internal to the update workflow | — | ✓ | — | Passed through. Never dropped for being empty. |
| `HasExistingCoveragesInRTE` | Envelope-level flag | — | — | — | Envelope, not a coverage. In `raw`. |

The processor **throws** rather than reporting "no insurance on file" when the endpoint did
not answer with a recognizable envelope: a non-2xx, the 200-with-an-empty-body MyChart gives
an unrecognized encounter context, or a body carrying none of the five lists (an expired
session's login page). Reporting any of those as "no coverage" is the failure this capability
exists to avoid.
