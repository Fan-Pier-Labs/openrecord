# `requestedRecords`

Every record release MyChart is preparing or holding for the patient — the
"Requested Records" activity, and the status-and-download half of the EHI
export flow. The request half is [`ehiExport/`](../ehiExport/).

| | |
| --- | --- |
| **Capabilities** | `get_requested_records` (read, `lessFrequentlyUsed`) · `download_requested_record` (read, returns a file, `lessFrequentlyUsed`) |
| **Source** | [`requestedRecords.ts`](requestedRecords.ts) · [`requestedRecords.processor.ts`](requestedRecords.processor.ts) · [`recordDownload.ts`](recordDownload.ts) |
| **Activity** | React `/app/requested-records` |

## Endpoints

| Request | Body | Purpose |
| --- | --- | --- |
| `GET /app/requested-records` | — | antiforgery token |
| `POST /api/requested-records/GetReleaseRecords` | `{}` | the three release lists |
| `GET /Documents/Released/Download` | `?releaseId=…&docId=…&downloadedFileName=…` | the package itself |

Epic's own activity has a third endpoint, `POST /api/requested-records/CancelRelease`
(`{ releaseId, isEhi }`), which withdraws a pending release. Nothing here calls it —
see [Not implemented](#not-implemented).

## Where this contract comes from

**Epic's shipped client, plus five signed-in reads.** No capture archive holds
a `GetReleaseRecords` response. What *has* been verified is the client that Epic
serves, and then the endpoint itself: the
activity's React bundle is public at
`/<mount>/scripts/lib/pxbuild/epic.px.client.requested-records.js`, and
`bun dev-scripts/probe-roi-surface.ts` reads it from the instance directory.

Sampling 200 hosts evenly from the 1,448 in
`list-all-mycharts/mychart-instances.json`, **171 served both bundles** — the
other 29 are gone, blocked, or directory URLs that point at a login path rather
than a mount. **All 171 agree** on:

- the two endpoint paths above, and no others in this activity
- the download URL and its three query parameters
- the status enum below, character for character
- the `EHI` and `VDT` type strings

Three Epic build hashes are represented among them, so this is not one build
seen 171 times. The one difference found: 5 of those 171 (an older build) post
`CancelRelease` without `isEhi` — an endpoint nothing here calls.

### Signed in, on five instances

`GetReleaseRecords` has since been called on **five real instances, on real
accounts, and answered 200 on all five** with exactly the envelope above:
`pendingReleases`, `currentReleases`, `pastReleases`, `isNotify`,
`hideDownloadWarning`, and no other key. So the envelope is observed, not
inferred.

### A real record, on three instances

An EHI export was then requested on the three instances that offer one, and all
three filed a release. What they answered, identically, is worth stating because
the fixtures had guessed four of these wrong:

| Field | What real Epic filed |
| --- | --- |
| `status` / `statusName` | **`8` / `InProgress`** — not `1` / `Submitted`. Nothing observed has ever sat in Submitted, so do not poll for it |
| `packageName` | **`Requested Record.zip` already set**, hours before any file exists — so it is not a signal that one does |
| `title`, `expireDateAndTime`, `isDownloadable` | literal **`null`**, not `''` or `false` — which is why every field here is optional |
| `requestDate` | zero-padded `MM/DD/YYYY` |
| `releaseId` | an opaque token, already escaped by Epic in its own scheme (`-2F`, `-3D`, `-24` for `/`, `=`, `$`). Pass it through untouched — `encodeURIComponent` leaves it alone, which is why the download URL is built with it |
| `documentId`, `requester`, `recipient`, `description`, `password` | empty strings |

`isEncrypted` was `false` on all three, and `password` empty, so **an encrypted
package is still unobserved**, as is a `VDT` type release. Those remain the
client's field names only.

### The package, and why `isDownloadable` is not the gate

One of those exports finished. The Available release it became, and the 11.6 MB
archive that came out of it, settle the one question the field names could not:

| Field | On a real Available release |
| --- | --- |
| `status` / `statusName` | `2` / `Available` |
| `documentId` | **set** — it was `''` while the export was building |
| `expireDateAndTime` | set, a month out |
| `isDownloadable` | **`null`** |

**`isDownloadable` is `null` on a package that downloads.** It is `null` while
the export is building too, so it never separates the two states, and any gate
requiring `=== true` refuses every real package there is. `isAvailable` reads
`documentId` instead: empty while Epic is building, set once there is a file,
and the download URL is built from it anyway. An explicit `isDownloadable:
false` is still honoured — MyChart saying no is not MyChart saying nothing.

Filing the request also emails the patient that one was made, which the
[export README](../ehiExport/README.md#submitting-emails-the-patient) covers
— it is the reason `request_ehi_export` is not a probe.

The download itself is a plain authenticated GET, and it answered in about 5
seconds with `application/zip`: 11,583 files, 46.8 MB uncompressed, Epic's
`EHITables/*.tsv` dump plus rich-text documents and a readme. No form, no
browser, no second request shape.

The request side is where organizations differ, and the sample is small but
unanimous in being uneven — of the same five instances, `GetEHIETemplates`
answered **three** with templates (one offering two of them, split by whether
certain sensitive data is included), refused **one with a 403** while serving
the activity's own page 200, and on **one** was intercepted by the web
application firewall in front of MyChart, which answered 200 with a block page.
So `MYCHART_EHI_EXPORT_UNAVAILABLE` is a real state a caller meets, and a 403
here means the organization has the activity but withholds the API — not that
the request shape is wrong.

So the **field names** are Epic's own, read off the code that consumes them.
Nothing about the **values** is verified, which is why every field on
[`mychart.types.ts`](mychart.types.ts) is optional, read through `rec<T>()`,
and emitted as `null` rather than guessed at. `fake-mychart` models these
routes from the same source and says so in its handler; `conformToShape` is
deliberately not used for them, because there is no capture skeleton to conform
to and borrowing one would dress a model in a capture's authority.

## Notes and research

- **Three lists, not a status field on one list.** `pendingReleases` is what
  Epic is still preparing, `currentReleases` what is released and fetchable,
  `pastReleases` what expired, was revoked or failed. A caller polling an EHI
  export watches an entry move from the first to the second.
- **`status` is a bare digit**, so the processor derives `statusName` beside it
  (never over it — the digit is MyChart's field). Epic's own enum:

  | | | | |
  | --- | --- | --- | --- |
  | `1` Submitted | `2` Available | `3` Revoked | `4` Expired |
  | `5` Failed | `6` FailedFileSize | `7` PendingProcessing | `8` InProgress |
  | `9` Complete | | | |

  Epic's UI branches on four of them and shows a download button on
  `isDownloadable` alone. `isAvailable()` here requires **both** `status === '2'`
  and `isDownloadable`, because a download link built for anything else gets a
  200 with an empty body, not an error.
- **`FailedFileSize` is its own state.** An export too large to package fails
  differently from one that errored, and Epic distinguishes them; so does
  `statusName`, rather than flattening both to "failed".
- **The download needs the row, not just the id.** `docId` and
  `downloadedFileName` come off the release — a caller cannot supply them — so
  `download_requested_record` reads the list first. That extra POST is also
  what lets it refuse with a reason ("is Submitted, so MyChart is holding no
  file for it yet") instead of saving a zero-byte medical record.
- **An encrypted package's password comes back with the file.** MyChart
  generates one per release and shows it beside the download button;
  `RequestedRecordFile.password` carries it, because the archive cannot be
  opened without it. It is in `json` mode and kept out of `concise`.
- **A `VDT` release is not an EHI export.** The same activity lists "download
  my record" packages and ROI releases sent to a third party. A caller after
  the export has to read `type`.

## Not implemented

**`CancelRelease`** — withdrawing a pending release. It is a write whose
response nobody has seen, and the only way to verify it is to submit a real
export and then cancel it, which is not something to do speculatively on
someone's chart. The endpoint and body are recorded above so that whoever
implements it does not start from nothing; the bar a write has to clear is the
one in [`medications/REFILL.md`](../medications/REFILL.md).

## Modes: what each mode carries

Part of the processor layer. The rules (never rename a MyChart field,
membership by field name, markup only in `raw`, never invent a shape) and the
drop-reason tags are in
[`docs/processor-layer-proposal.md`](../../../../docs/processor-layer-proposal.md).

### `get_requested_records`

`POST /api/requested-records/GetReleaseRecords`.

| Field | What it is | Derived | Standard / JSON | Concise | Reasoning |
| --- | --- | :-: | :-: | :-: | --- |
| `pendingReleases`, `currentReleases`, `pastReleases` | The three lists | — | ✓ | ✓ | The whole point of the endpoint. |
| `…[].releaseId` | Release id | — | ✓ | ✓ | What `download_requested_record` takes. |
| `…[].packageName`, `.type`, `.requestDate`, `.expireDateAndTime`, `.isDownloadable`, `.isEncrypted` | Which package, when, until when, fetchable or not | — | ✓ | ✓ | What a poll is for. |
| `…[].statusName` | What `status` means | ✓ | ✓ | ✓ | `status` is a digit; this is the answer the caller wants. |
| `…[].status` | MyChart's status digit | — | ✓ | — | Kept so nothing shadows MyChart's own field. |
| `…[].documentId` | The document behind the package | — | ✓ | — | Link material, not an answer. |
| `…[].title`, `.description`, `.requester`, `.recipient` | Labels off the row | — | ✓ | — | Detail. |
| `…[].password` | The encrypted package's password | — | ✓ | — | A secret that only matters once the file is in hand; `download_requested_record` returns it with the bytes. |
| `isNotify`, `hideDownloadWarning` | UI flags | — | ✓ | — | Detail. |

### `download_requested_record`

`GET /Documents/Released/Download`. Returns a file, so it has no output modes:
`fileName`, `mimeType`, `bytes`, plus `releaseId`, `packageName` and
`password`.
