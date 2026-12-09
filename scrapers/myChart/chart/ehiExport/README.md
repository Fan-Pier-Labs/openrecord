# `ehiExport`

The Electronic Health Information export — the 21st Century Cures Act "export
your whole record" surface: which exports an instance offers, and asking it for
one.

| | |
| --- | --- |
| **Capabilities** | `get_ehi_export` (read, `lessFrequentlyUsed`) · `request_ehi_export` (write, `lessFrequentlyUsed`) |
| **Source** | [`ehiExport.ts`](ehiExport.ts) · [`ehiExport.processor.ts`](ehiExport.processor.ts) · [`ehiExportRequest.ts`](ehiExportRequest.ts) |
| **Activity** | React `/app/release-of-information` |

**The status poll and the download are a different activity**, and live in
[`requestedRecords/`](../requestedRecords/) — `get_requested_records` and
`download_requested_record`. The whole flow is four calls:

```
get_ehi_export            which templates this organization offers
request_ehi_export        files the request                       (hours to days)
get_requested_records     Submitted -> InProgress -> Available
download_requested_record the package
```

## Endpoints

| Request | Body | Purpose |
| --- | --- | --- |
| `GET /app/release-of-information` | — | antiforgery token |
| `POST /api/release-of-information/GetEHIETemplates` | `{}` | the templates on offer |
| `POST /api/release-of-information/CreateROIRelease` | `{ templateID, patientComment, isEhie: true, isNoBuildEhie }` | file the request |

Two more endpoints belong to this activity and are not called here:
`GetEHIELegalText` (`{ templateID }`, with `PageNonce`) is the consent text
Epic's form shows before its confirm dialog, and `GetROIFormsAndTemplates` /
`GetROITemplateDetails` drive the *other* half of the activity — releasing
records to a third party, which is not an EHI export. See
[Not implemented](#not-implemented).

## Requesting an export

`request_ehi_export` reads the templates, picks one, and posts
`CreateROIRelease` — the three steps Epic's own form takes. It mirrors the
form's behaviour rather than inventing its own:

- **The default template is the first one**, which is what Epic's reducer
  preselects (`templates.length > 0 && !existingEHIE ? templates[0].id : ''`).
- **A named template is checked against the list** before anything is posted.
  An id MyChart does not know would be a 200 that exports nothing.
- **`existingEHIE` is a refusal.** Epic hides the request form entirely when it
  is set, so a second request is neither wanted nor known to be accepted; the
  capability refuses and points at `get_requested_records`.
- **`isNoBuildEhie` means the instance has no template build** and exports one
  fixed package. The form then submits an empty `templateID`, and so does this.

### Where this stops, and why

**Three real submissions, no completed export.** The endpoint and its body were
verified first across 171 instances' shipped clients (the method and the sample
are in
[`requestedRecords/README.md`](../requestedRecords/README.md#where-this-contract-comes-from)),
and the request has since been submitted on three real accounts. All three
answered **a bare `true`** — exactly the truthiness the client reads and nothing
structured — and all three then filed a release that
[`requestedRecords/README.md`](../requestedRecords/README.md#a-real-record-on-three-instances)
sets out field by field.

So `accepted` is observed, and one of those exports has since finished and been
downloaded — see
[`requestedRecords/README.md`](../requestedRecords/README.md#the-package-and-why-isdownloadable-is-not-the-gate).

Two things follow, and both are in the code now:

- **The submit's own answer proves nothing.** Epic answers `CreateROIRelease`
  with a bare `true` — no id, no echo of the body — so an instance that ignored
  the request is indistinguishable from one that took it. That is precisely how
  `request_refill` came to report submissions that never happened. Epic's own
  page navigates to Requested Records after submitting; so does this, reading
  the activity before and after and reporting only a release that was not there
  before. Nothing to confirm means `MYCHART_WRITE_NOT_CONFIRMED`, not a result.
- **A template is never chosen on the caller's behalf.** Epic's form preselects
  the first, but a person reading that form sees the others. One real instance
  offers exactly two — a record *with* certain sensitive data (drug and STI
  results, genetics, behavioural health, psych visits) and one without — so
  picking either silently is wrong in both directions. With more than one on
  offer and none named, this refuses and lists them. A `template_id` sent to a
  `isNoBuildEhie` instance is refused too, rather than quietly dropped.

### Submitting emails the patient

MyChart sends the patient an email saying a records request was filed on their
account — observed on a real account, not inferred. It is the one side effect of
this capability that reaches someone outside the API, and it is why this is not
a call to make speculatively to see whether an instance supports it: the patient
hears about the attempt either way. `get_ehi_export` answers that question
without filing anything.

The activity's envelope carries `isNotify`, `true` on every instance read.
Whether that flag governs the email or merely reports it has not been
established, so a `false` there is not permission to submit quietly.

Submitting is also not reversible from here and most instances allow one at a
time, so it stays a deliberate act. How long an export takes is one
measurement, not a rule: the figure this code quotes is common guidance.

**And not every organization will take one.** Signed in on five real instances,
`GetEHIETemplates` answered three with templates, refused one with a 403 while
serving the activity's own page 200, and on one was answered by the firewall in
front of MyChart with a block page. Whoever submits the first real export should
expect to pick an instance for it rather than any instance working — and a 403
here is the organization withholding the API, not a wrong request shape. Two
more instances answered the same 403 later, so both `get_ehi_export` and
`request_ehi_export` report it as `MYCHART_EHI_EXPORT_UNAVAILABLE` (permanent),
not as a retryable `MYCHART_HTTP_ERROR`.

So `CreateROIRelease`'s answer is read exactly as far as Epic's own client
reads it. The shipped client does this and nothing more:

```js
// epic.px.client.release-of-information.js
onSuccess: (e) => (e ? navigateTo('Documents/Released') : showSubmissionError())
```

A truthy payload means submitted; no field in it is inspected. `accepted` on
the result is that test and is labelled as such — but it is not what this
reports success on. **The receipt is the poll, and this scraper does the
polling itself**: it reads Requested Records before and after the submit and
returns the release that was not there before, throwing
`MYCHART_WRITE_NOT_CONFIRMED` when there is none. That is what makes this write
shippable where [`request_refill`](../medications/REFILL.md) was not: a refill
that silently failed was invisible, and this one cannot be.

## Not implemented

- **`GetEHIELegalText`** — the organization's consent text, which Epic shows
  before its confirm dialog. Fetching it *after* a submit would be consent
  theatre, and fetching it before would mean either a second round trip inside
  a write or a separate capability nobody asked for. Every client
  confirmation-gates a write, and the capability's description carries the
  warning. It is recorded here with its body (`{ templateID }`, `PageNonce` sent
  empty, as everywhere else in this repo) for whoever wants to surface it.
- **The third-party ROI release** (`GetROIFormsAndTemplates`,
  `GetROITemplateDetails`, and `CreateROIRelease` with `isEhie: false` and a
  `formID`/`recipientFlag`) — sending records *to someone else*. A different
  feature from exporting your own chart, with its own consent surface.
- **Cancelling** a filed request: `CancelRelease`, in
  [`requestedRecords/`](../requestedRecords/README.md#not-implemented).

## Notes and research

- Coverage is uneven per deployment: an instance that has not configured the activity
  serves it and returns an empty template list. `request_ehi_export` refuses rather than
  posting into it.
- The activity is gated on two Epic security points, `MakeRoiAndEhieRequests` **and**
  `ReleaseOfInformation`. An account without them gets the activity's "no access" page,
  which carries a token but whose API calls fail.
- The templates are the closest thing MyChart has to a "download everything" button, which
  is why `get_ehi_export` existed on its own for as long as it did, despite returning no
  clinical data itself.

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

## `get_ehi_export`

`POST /api/release-of-information/GetEHIETemplates`.

| Field | What it is | Derived | Standard / JSON | Concise | Reasoning |
| --- | --- | :-: | :-: | :-: | --- |
| `ehieTemplates[].name`, `.description` | Export template | — | ✓ | ✓ | What can be exported. |
| `ehieTemplates[].id` | Template id | — | ✓ | — | What `request_ehi_export` takes. |
| `existingEHIE`, `isNoBuildEhie` | Whether an export exists / is offered | — | ✓ | — | Detail. |
| `ehieTemplates[].hideAdditionalComments` | Form config | — | — | — | UI flag. |
| `__Status`, `__UpdateableSettings.*` | Throttle and queue settings of the server itself | — | — | — | Internal. |

## `request_ehi_export`

`POST /api/release-of-information/CreateROIRelease`, between two reads of
Requested Records. A write, so it has no output modes: it returns `templateID`,
`templateName`, `isNoBuildEhie`, `accepted`, MyChart's own `response`, and
`release` — the row the request became, read back out of the activity. Anything
that cannot produce that `release` throws instead of returning.
