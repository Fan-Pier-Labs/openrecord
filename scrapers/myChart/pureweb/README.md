# `pureweb` — downloading pictures from Fujifilm PureWeb

MyChart's imaging handoff lands on whichever viewer the organization bought. The
[`eunity/`](../eunity/) package speaks eUnity; this package speaks the other vendor seen so far:
**Fujifilm PureWeb** — specifically "Synapse Mobility", Calgary Scientific's ResolutionMD client on
the PureWeb platform (`/viewer/js/resmd*.js`). An organization running something else answers
`unsupported` from both pipelines.

| | |
| --- | --- |
| **Capabilities** | `download_imaging_study` — reached only after an eUnity attempt reports `unsupportedViewer.vendor === 'pureweb'`; see [`downloadImagingStudyPureWeb.ts`](downloadImagingStudyPureWeb.ts) |
| **Source** | [`pureWebSession.ts`](pureWebSession.ts) (HTTP handshake, permission gate) · [`pureWebProtocol.ts`](pureWebProtocol.ts) (the WebSocket wire format) · [`pureWebResolveStudy.ts`](pureWebResolveStudy.ts) (the one WS round trip) · [`pureWebDownload.ts`](pureWebDownload.ts) + [`pureWebZip.ts`](pureWebZip.ts) (the ZIP) · [`dicomDataset.ts`](dicomDataset.ts) (DICOM tag walk) · [`pureWebImageDecode.ts`](pureWebImageDecode.ts) (JPEG Lossless → 16-bit PNG + 8-bit JPEG) |

Verified end to end against **one** live instance (a hospital system's `fujimobility.<org>.org`),
real X-ray and CT studies. Everything below is scoped to what that instance actually did — a study this can't read
(multi-frame, color, a different transfer syntax) throws a specific error rather than guessing at
a wider format.

## Why eUnity's approach doesn't carry over

PureWeb **renders server-side** and streams JPEG frames to the browser (`PurewebViewController`,
`image/jpeg`). There is no WADO, QIDO or DICOMweb path in the client to fetch pixels from, and no
REST endpoint that turns the handoff's encrypted `AccessionNumber` into a study identifier — that
resolution only happens inside a stateful WebSocket session. Everything else (download the
resolved study, decode the pixels) is plain HTTP once that one round trip is done.

## The pipeline

| # | Step | Where |
| --- | --- | --- |
| 1 | `POST /Extensibility/Redirection/FdiData?fdi=…&ord=…` → SAML URL, same as eUnity | MyChart |
| 2 | Follow the SAML chain; it ends on `<host>/viewer/`, titled "Synapse Mobility" | PureWeb |
| 3 | `GET /pureweb/settings/client` — the `downloadZippedStudy.isCurrentUserPermitted` gate (see below) | PureWeb |
| 4 | `GET /pureweb/action` — the encrypted `AccessionNumber`, verbatim JSON | PureWeb |
| 5 | `POST /pureweb/app?name=imageviewer`, then `POST` to the `<location>` it returns — two hops to a server-chosen app-session URI | PureWeb |
| 6 | Open a WebSocket at that URI with `http(s)`→`ws(s)` and `/pureweb`→`/pureweb/ws` | PureWeb |
| 7 | Replay the client's command sequence (handshake, session modes, then `SearchFetch` carrying step 4's JSON verbatim); the server's `SessionStorage`/`SearchResults` reply carries the resolved `StudyInstanceUID` + `RepositoryName` | PureWeb |
| 8 | `GET /pureweb/data/downloadStudy?StudyInstanceUID=…&DicomRepository=…&requestID=<uuid>` → a ZIP of `.dcm` files | PureWeb |
| 9 | Parse each DICOM file's dataset, decode its `PixelData` at full bit depth, write a 16-bit PNG, apply modality/VOI windowing, encode an 8-bit JPEG | local |

**No browser is involved** for steps 3–9 — step 2's SAML chain is the same `followSamlChain` used
for eUnity. Verified by driving the real protocol with headless Chromium first (to capture the
WebSocket's wire format) and then reproducing it with plain HTTP + WebSocket calls against the
same live instance.

## The things that bite

- **There is no REST endpoint for AccessionNumber → study resolution.** `GET /pureweb/data/search`
  with the encrypted accession answers `{"list": []}` — it is not the right call. The resolution
  only happens inside the WebSocket's `SearchFetch` command.
- **Every outgoing command bundle has to be a binary WebSocket frame, not a text one** — a text
  frame gets the connection closed with code 1003 ("Text messages not supported"). The payload is
  still plain XML text (`<commands>…</commands>`). Incoming replies are binary frames too.
- **The commands have to go out in the real client's order, paced by the server's replies.**
  `ConnectSession` + `InitializeSessionStorage` first; after the server's first reply,
  `SetMetadataMode`, `DisableLoupe` and a `ChangeState` bundle (one frame each); then `SearchFetch`
  (with `SetMetadataDateFormat`, `SearchFormReset` and `UpdateSequenceId` 2–5 around it) only after
  the server has sent its `SearchRepositories` storage entry. Skip steps or send everything at once
  and the server answers only generic session-init messages, never `SearchResults`.
- **The `SessionId` in `InitializeSessionStorage` and `SearchFetch` is the `JSESSIONID` cookie's
  value**, the same one the browser sends on the WebSocket.
- **A reply part carries several `SessionStorageParams` blocks**, so `SearchResults` has to be
  matched inside its own block — a lazy match across blocks swallows earlier ones and fails to parse.
- **`SearchParameters` is passed through as the verbatim string `GET /pureweb/action` returned**,
  not re-serialized from parsed JSON. The server appears to match on the exact string.
- **The server's response is its own multipart framing**, not JSON-over-WebSocket: a
  `\r\n--<boundary>\r\n` delimited stream of parts, each with a `Content-Description` header
  (`SessionStorage`, `ApplicationState`, `DiffScript`, `pureweb-keep-alive`, `SequenceId`), whose values are JSON
  strings wrapped in XML CDATA. One WebSocket message is not necessarily one complete part. The
  resolved study, when the server does send it, is a `SessionStorage` part whose body has a
  `<key>SearchResults</key>` entry.
- **The app-session URI's path segments are opaque and server-assigned** — `unix:0.0/<n>/<id>` —
  never computed, only followed from the `<Target><location>` the server hands back at each of the
  two `POST /pureweb/app` hops.
- **`GET /pureweb/settings/client` answers differently shaped bodies** depending on `Accept`: XML
  with PascalCase tags (`DownloadZippedStudy`) by default, JSON with camelCase keys
  (`downloadZippedStudySettings`) with `Accept: application/json` — which is what the real viewer
  sends, and what this pipeline sends too.
- **`downloadStudyEnabled` and `downloadZippedStudySettings` live under `userInterfaceSettings`,
  not at the document root** — `{"userInterfaceSettings":{"downloadStudyEnabled":false,
  "downloadZippedStudySettings":{"enabled":true,"restricted":false,"isCurrentUserPermitted":true}}}`.
  The permission gate is `downloadZippedStudySettings.isCurrentUserPermitted`, not
  `downloadStudyEnabled`. The latter was `false` on the verified instance; zipped-study download
  was enabled, unrestricted, and permitted — that's the setting this pipeline actually checks before
  attempting a download. An instance where it's `false` is reported as `unsupportedViewer`, the
  same as an unrecognized vendor: retrying can't change an organization's own setting.
- **The ZIP's entries are real DICOM, not rendered JPEGs** — each one carries a standard 128-byte
  preamble and `DICM` magic. This resolved the open question in the original research: no new
  image-rendering scheme is needed, only a DICOM decode path.
- **The transfer syntax is JPEG Lossless (`1.2.840.10008.1.2.4.70` on the verified instance; `.57`
  is the other Process 14 variant and is accepted too), not baseline JPEG.** `jpeg-js` — already a
  dependency here, used by [`clo-image-parser/`](../clo-image-parser/) — can't decode it; nothing
  else in this repo could either. `jpeg-lossless-decoder-js` was added for this one purpose. The
  final JPEG is still encoded with `jpeg-js`, via the CLO pipeline's own
  [`convertBitmapToJpgPureJs`](../clo-image-parser/exporters/to_jpg_purejs.ts) — one encode path for
  every image format this library produces.
- **Both JPEG-family transfer syntaxes use Explicit VR Little Endian for the main dataset** (DICOM
  PS3.5 Table A-1) even though the compressed syntax name suggests otherwise — only `PixelData`
  itself is special (encapsulated, undefined length, fragmented via `(FFFE,E000)` items). One
  element walker in [`dicomDataset.ts`](dicomDataset.ts) covers the File Meta group and the main
  dataset.
- **`jpeg-lossless-decoder-js`'s published package is missing its own declared `.d.ts`** — the
  `types` field in its `package.json` points at a file that isn't in the npm tarball. Worked around
  with a local ambient declaration, [`jpeg-lossless-decoder-js.d.ts`](jpeg-lossless-decoder-js.d.ts),
  for the one method this library calls.
- **The viewer shows 8-bit JPEGs; the files behind it are 12- or 16-bit.** The viewer's own
  settings panel reads "JPEG Quality: 85" — it renders server-side to an 8-bit JPEG and streams
  that. The ZIP is the original data: on the verified instance CR studies stored all 16 bits, and
  CT and DX studies stored 12 bits in 16-bit words (`BitsStored` 12, `BitsAllocated` 16). So a
  client that saved what the viewer shows would keep under 1/16th of a CT's gray levels.
- **What is saved, per image**: the 8-bit windowed JPEG (the viewer's look, using the file's own
  window; `MONOCHROME1` inverted); a **16-bit grayscale PNG** with every stored sample, signed data
  offset by half its range and each value shifted up to fill 16 bits (`stored << (16 - BitsStored)`)
  so it is neither near-black nor lossy — reversible from `detail.bitsStored`/`detail.signed`; and
  the **original `.dcm`**, byte for byte, once per file. Real units are
  `stored * detail.rescaleSlope + detail.rescaleIntercept` (Hounsfield units for CT).
- **Stack order and Z position** come from the file, not the ZIP's entry order: images sort by
  `SeriesNumber`, then `InstanceNumber` (falling back to `ImagePositionPatient` z, then
  `SliceLocation`), and `detail` carries `instanceNumber`, `imagePositionPatient`,
  `imageOrientationPatient`, `sliceLocation`, `sliceThickness` and `pixelSpacing` (mm) when the
  file has them. A 97-slice CT across 4 series (axial stacks and a localizer) came back in order with z
  stepping by the slice thickness; radiographs carry an instance number and spacing but no
  position, as expected.
- **Multi-frame** files become one image per frame (`detail.frameIndex`/`frameCount`) when the file
  has one fragment per frame, or native (uncompressed) `PixelData`. Any other multi-frame layout
  throws: frame boundaries would need the Basic Offset Table, which is not read.
- **Scope, deliberately narrow**: `SamplesPerPixel` 1, `MONOCHROME1`/`MONOCHROME2`, 8 or 16 bits
  allocated, uncompressed (Explicit VR Little Endian) or JPEG Lossless. Every study seen so far
  was exactly that (X-ray and CT). Color, JPEG 2000, baseline JPEG and implicit VR throw a named
  error rather than attempting an unverified path.
