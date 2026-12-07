# `ehiExport`

The Electronic Health Information export — the 21st Century Cures Act
"export your whole record" surface. One package holding far more than the
portal's own activities show, and the one artifact a patient can hand to anyone.

This folder lists what an instance offers and submits a request against it.
The request is then **collected** in the Requested Records activity, which is
[`../requestedRecords/`](../requestedRecords/): its status and its bytes both
live there, exactly as Epic's own flow navigates there after a submit.

| | |
| --- | --- |
| **Capabilities** | `get_ehi_export` (read, `lessFrequentlyUsed`) · `request_ehi_export` (write, `lessFrequentlyUsed`) |
| **Source** | [`ehiExport.ts`](ehiExport.ts) · [`ehiExport.processor.ts`](ehiExport.processor.ts) · [`ehiExportRequest.ts`](ehiExportRequest.ts) |
| **Activity** | React `/app/release-of-information` |

## Endpoints

| Request | Body | Purpose |
| --- | --- | --- |
| `GET /app/release-of-information` | — | antiforgery token |
| `POST /api/release-of-information/GetEHIETemplates` | `{}` | the templates on offer, and whether a request already exists |
| `POST /api/release-of-information/GetEHIELegalText` | `{ templateID, PageNonce: '' }` | the consent text the patient is agreeing to |
| `POST /api/release-of-information/CreateROIRelease` | `{ patientComment, isNoBuildEhie, templateID, isEhie: true }` | submit the request |

Epic's bundle names two more on this activity, both for the *other* flow it
serves — an ordinary release of information to a third party, `isEhie: false` on
the same `CreateROIRelease`: `GetROIFormsAndTemplates` and
`GetROITemplateDetails`. Neither is implemented; a patient asking for their own
record never reaches them.

## How the request bodies are known

**From Epic's own client**, `epic.px.client.release-of-information.js`, read on
**9 live instances** where every one of the four endpoint paths, the four keys
of the `CreateROIRelease` body, and the `PageNonce` on the legal-text call were
identical. The bundles are fetchable without credentials
([`SCRAPING.md`](../../SCRAPING.md)), which is what made a 9-instance sample
cheap rather than aspirational.

**No real EHI export request has been watched landing.** See the next section
for why that does not make this an unverified write.

## `request_ehi_export` verifies itself

The rule for a write nobody has watched land is that it ships no scraper
([`docs/processor-layer-todo.md`](../../../../docs/processor-layer-todo.md) §1a),
and the reason is specific: an endpoint that ignored the body still answers
HTTP 200, so the patient believes their record is on the way when nothing is.
`request_refill` is declared-not-implemented for exactly that.

This flow has a way out of that trap, and it is Epic's own: submitting navigates
to Requested Records, where the new request is a row. So `requestEhiExport`
**reads that activity before submitting and again afterwards, and reports
success only for a release that was not there before.** A `CreateROIRelease`
that MyChart ignored leaves the list unchanged, and the capability throws —
telling the caller in as many words to treat the export as *not* requested —
rather than returning a payload a caller would act on. The confirmation is not
a one-off verification someone did once; it runs on every call, against the
instance in front of it.

The throw carries `MYCHART_WRITE_NOT_CONFIRMED`, and each of the four refusals
before the submit has its own code, so a caller branches on the cause rather
than on prose: [`docs/error-codes.md`](../../../../docs/error-codes.md).

That is what makes this a write worth shipping rather than one to declare and
withhold. It is **not** a substitute for watching one land on a real account,
which is still owed: until then nobody has seen which status a real export
passes through first, or how long Epic takes.

## Notes and behaviours that bite

- **`get_ehi_export` lists; it does not request.** Reading the catalogue answers
  the question patients actually ask — *does this hospital offer a full export
  at all?* — and coverage is uneven per deployment. An instance that has not
  configured the activity serves it and returns an empty template list.
- **One outstanding export per record**, reported as `existingEHIE`. It is what
  Epic's own page gates its submit button on: true replaces the request form
  with a banner linking to Requested Records. `request_ehi_export` refuses on
  it **before sending anything**, and points at `get_requested_records`.
- **`isNoBuildEhie` is a different instance, not a different option.** Where it
  is set there are no templates to choose between and Epic submits an empty
  `templateID` — the whole record rather than a built subset. So `template_id`
  is optional where exactly one template exists or none does, and is *refused*
  on a no-build instance rather than sent for the server to ignore.
- **The consent text is a gate, not a courtesy.** Epic renders its submit button
  inside the legal-text fetch, so a request is never sent before the patient has
  the text. This follows that: `GetEHIELegalText` is not tolerated-on-failure,
  and the text it returned comes back on the result as the thing that was
  agreed to.
- **`PageNonce: ''` is accepted**, as it is on every other endpoint here that
  names a nonce (labs, conversations — see `chart/labs/labResults.ts`). The
  field has to be present; its value has never had to be real.
- **The request cannot be withdrawn through this capability.** Epic's
  `requested-records` bundle has `CancelRelease` for that and nothing here wires
  it; the capability's description says so, because a model that offers to undo
  a legal records request and then cannot is worse than one that never offered.

## Modes: what each mode carries

Part of the processor layer. The rules (never rename a MyChart field, membership
by field name, markup only in `raw`, never invent a shape) and the drop-reason
tags used in the Reasoning column are in
[`docs/processor-layer-proposal.md`](../../../../docs/processor-layer-proposal.md);
example output in all four modes is in
[`docs/processor-layer-examples.md`](../../../../docs/processor-layer-examples.md).

Columns: **Field** (MyChart's name, or the derived name), **What it is**,
**Derived** (✓ when the processor computes it from other fields; such a field
is never in `raw`), **Standard / JSON**, **Concise**, **Reasoning** (why the
field is in or out of each of the two).

Fields that share a description and a fate are grouped on one row. A group's
members are all listed so nothing is implied.

### `get_ehi_export`

`POST /api/release-of-information/GetEHIETemplates`.

| Field | What it is | Derived | Standard / JSON | Concise | Reasoning |
| --- | --- | :-: | :-: | :-: | --- |
| `ehieTemplates[].name`, `.description` | Export template | — | ✓ | ✓ | What can be exported. |
| `ehieTemplates[].id` | Template id | — | ✓ | — | What `request_ehi_export` takes as `template_id`. |
| `existingEHIE`, `isNoBuildEhie` | Whether an export already exists / whether templates are offered at all | — | ✓ | — | Both decide whether a request is possible; `request_ehi_export` reads them itself. |
| `ehieTemplates[].hideAdditionalComments` | Form config | — | — | — | UI flag. |
| `__Status`, `__UpdateableSettings.*` | Throttle and queue settings of the server itself | — | — | — | Internal. |

### `request_ehi_export`

A write: it returns what it did, not a projection of a payload, so `mode` does
not apply. `submitted` is always `true` — every other outcome throws, including
the one where MyChart answered 200 and listed nothing.

| Field | What it is |
| --- | --- |
| `templateId`, `templateName` | The template the export was requested against; `null` on a no-build instance |
| `release` | The Requested Records row the request became — the same standard object `get_requested_records` returns, so `releaseId` is immediately usable |
| `legalText` | The consent text MyChart required, as MyChart worded it |
| `message` | What to tell the patient, including that Epic gives no estimate |

## Verified

The endpoint contract on **9 live instances'** own client bundles (above), and
`GetEHIETemplates` itself against three real instances' responses
(`fake-mychart/src/data/realShapes.ts`). The flow end to end against
`fake-mychart`
(`scrapers/myChart/__tests__/fake-mychart/capabilities.integration.test.ts`):
request → listed in Requested Records → refused a second time, plus the
no-build, unknown-template, no-templates and ignored-request paths in
[`__tests__/ehiExportRequest.unit.test.ts`](__tests__/ehiExportRequest.unit.test.ts).
**No request has been watched landing on a real account**, and no release has
been seen changing status.
