# `requestedRecords`

The Requested Records activity — where a record release the patient asked for is
collected. The other half of [`ehiExport/`](../ehiExport/): that folder lists the
EHI export templates an instance offers and submits a request against one, and
Epic's own flow then navigates here. **This is the only surface that says
whether a package is ready, and the only one that serves its bytes.**

| | |
| --- | --- |
| **Capabilities** | `get_requested_records` (read, `lessFrequentlyUsed`) · `download_requested_record` (read, returns a file, `lessFrequentlyUsed`) |
| **Source** | [`requestedRecords.ts`](requestedRecords.ts) · [`requestedRecords.processor.ts`](requestedRecords.processor.ts) · [`releaseDownload.ts`](releaseDownload.ts) |
| **Activity** | React `/app/requested-records` (Epic's own links call it `Documents/Released`) |

## Endpoints

| Request | Body | Purpose |
| --- | --- | --- |
| `GET /app/requested-records` | — | antiforgery token |
| `POST /api/requested-records/GetReleaseRecords` | `{}` | every release on this record, in three lists |
| `GET /Documents/Released/Download` | `?releaseId=…&docId=…&downloadedFileName=…` | the package bytes |

Not implemented, documented so nobody has to read the bundle again:
`POST /api/requested-records/CancelRelease`, body `{ releaseId, isEhi }` — Epic's
"cancel request" button. Nothing needs it yet.

## Provenance — read this before trusting the field list

**No response from these endpoints has ever been captured.** No account this
project can reach has a record release on file, so there is nothing to capture.

Everything here instead comes from Epic's own client bundle,
`epic.px.client.requested-records.js`, read on **9 live instances** where it was
identical in every respect recorded below: the endpoint paths, the download
link's three parameters, the nine status codes, the envelope's five keys, and
every field name the row reads. The bundles are fetchable without credentials
(see [`SCRAPING.md`](../../SCRAPING.md)), which is what made a 9-instance sample
cheap; the ninth agreed with the first byte for byte.

So the **names** are Epic's and the **shape** is Epic's. What is unknown is each
value's type, whether an instance ever omits one, and — most importantly — the
*timeline*: how long a real export sits at each status and in what order it
moves. Nothing here models one, and `fake-mychart` deliberately does not either
(`fake-mychart/src/data/releaseShapes.ts` says why).

## Notes and behaviours that bite

- **Three lists, not one.** `pendingReleases` (asked for, not finished),
  `currentReleases` (finished and unexpired), `pastReleases` (expired, revoked,
  done with). A lookup by id has to search all three — `releasesFrom()` does.
- **`status` is a string, `'1'`–`'9'`**, and it is Epic's own enum:
  Submitted, Available, Revoked, Expired, Failed, FailedFileSize,
  PendingProcessing, InProgress, Complete. `statusDescription` names it;
  a code Epic has never published comes out `null` rather than guessed at.
- **The download gate is two fields, not one.** Epic's row renders the link on
  `isDownloadable` **and** a non-empty `expireDateAndTime`, and nowhere else.
  `canDownload` is both halves, so a release flagged downloadable with no
  expiry — which Epic itself would not offer — is not reported as downloadable
  here either.
- **`type` discriminates three flows**: `'EHI'` is a whole-record export,
  `'VDT'` is a downloaded visit record, and **absent or empty is an ordinary
  release of information**. Epic's own heading logic is
  `title || (type === 'EHI' ? <ehie string> : type ? '' : <roi string>)`, which
  is why an empty `type` is meaningful rather than missing.
- **An EHI package is an encrypted ZIP and `password` is how it opens.** MyChart
  shows it to the patient on this page, so it is in `standard`, in `json` **and
  in `concise`**: a caller handed the bytes without it cannot read the record.
  It rides on the downloaded file too (`ReleaseFile.password`).
- **`download_requested_record` takes one id and looks the other two up.** Epic
  builds the link from three fields of the row it is rendering. Asking a caller
  for `releaseId`, `documentId` and `packageName` verbatim buys one saved
  request and pays for it by silently serving the wrong release, or nothing, if
  any of the three is wrong. It also means the refusal can say *why* there is no
  file — still being prepared, failed, expired are three different answers to
  "where is my record", and **all of them are 200s on this route**.
- **No download is a 200, not a 404** (modelled on the DCS route, which was
  measured doing exactly this for an id it will not serve). Both plausible
  refusals are checked on the payload: an empty body, and an HTML page where the
  package should be. Unlike the Document Center, `text/html` is never a real
  package here, so it needs no exception.
- **The three download refusals are told apart by code**, not by their wording:
  `MYCHART_NO_SUCH_DOCUMENT` (no such release on this record),
  `MYCHART_DOCUMENT_NOT_RELEASED` (listed, no file — still building, failed or
  expired) and `MYCHART_DOWNLOAD_FAILED`
  ([`docs/error-codes.md`](../../../../docs/error-codes.md)).

## Modes: what each mode carries

Part of the processor layer. The rules (never rename a MyChart field, membership
by field name, markup only in `raw`, never invent a shape) are in
[`docs/processor-layer-proposal.md`](../../../../docs/processor-layer-proposal.md).

Columns: **Field** (MyChart's name, or the derived name), **What it is**,
**Derived** (✓ when the processor computes it; such a field is never in `raw`),
**Standard / JSON**, **Concise**, **Reasoning**.

### `get_requested_records`

`POST /api/requested-records/GetReleaseRecords`. The three lists are projected
identically; the table describes one release.

| Field | What it is | Derived | Standard / JSON | Concise | Reasoning |
| --- | --- | :-: | :-: | :-: | --- |
| `releaseId` | The release's id | — | ✓ | ✓ | What `download_requested_record` takes. |
| `title`, `description` | What the release is | — | ✓ | title | `description` can be long; the title is the row. |
| `type` | `EHI` / `VDT` / empty (ROI) | — | ✓ | ✓ | Which flow this came from. |
| `status` | Epic's code, `'1'`–`'9'` | — | ✓ | — | The code itself; `statusDescription` is the readable half. |
| `statusDescription` | The word Epic's page shows | ✓ | ✓ | ✓ | "is my export ready" is the question this activity exists for. |
| `requestDate`, `expireDateAndTime` | When it was asked for / when it goes | — | ✓ | ✓ | The download window. |
| `isDownloadable` | Epic's flag | — | ✓ | — | Half of the gate; `canDownload` is the usable answer. |
| `canDownload` | `isDownloadable` **and** an expiry | ✓ | ✓ | ✓ | Epic's own gate, both halves. |
| `password`, `isEncrypted` | How the package opens | — | ✓ | `password` | Without it the bytes are unreadable. |
| `isEhiExport` | `type === 'EHI'` | ✓ | ✓ | — | `type` already carries it in concise. |
| `documentId`, `packageName` | The download link's other two parameters | — | ✓ | — | Opaque; the capability reads them itself. |
| `recipient`, `requester` | Who it went to / who asked | — | ✓ | — | Detail, and usually empty for a self-request. |
| `isNotify`, `hideDownloadWarning` | Page config | — | ✓ | — | Envelope flags, not a release. |

### `download_requested_record`

Returns a `FilePayload` (bytes, a safe `fileName`, `mimeType`), not JSON, plus
`releaseId`, `packageName`, `password` and the `status` the release had when it
was fetched. `mode` does not apply.

## Verified

The contract on **9 live instances'** own client bundles (above). The *scrapers*
are covered end to end against `fake-mychart`
(`scrapers/myChart/__tests__/fake-mychart/capabilities.integration.test.ts`):
request → listed → download, plus the refusals for a pending release, an expired
one, and an id the record does not hold. **No download of a real EHI package has
been watched**, and no release has ever been seen changing status.
