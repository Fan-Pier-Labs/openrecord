# `eunity` — downloading the actual pictures

MyChart hands imaging off to whichever DICOM viewer the organization bought, on its own host,
reached through a SAML chain. **This package speaks exactly one of them: eUnity** (by Client
Outlook, now Hyland). Everything below is that vendor's protocol; see
[Other viewers](#other-viewers) for what happens at an organization running something else. eUnity speaks a proprietary binary protocol — raw
AMF3 over two servlets — and returns pixels in a proprietary compressed format. This package
gets the bytes; [`../clo-image-parser/`](../clo-image-parser/) turns them into images.

| | |
| --- | --- |
| **Capabilities** | `download_imaging_study` (read, media) — the discovery half is [`../chart/labs/`](../chart/labs/) |
| **Source** | [`imagingViewerVendor.ts`](imagingViewerVendor.ts) (which vendor, supported or not) · [`imagingViewer.ts`](imagingViewer.ts) (FDI context, SAML chain) · [`imagingDirectDownload.ts`](imagingDirectDownload.ts) (AMF session, downloads) · [`shared/amf3Reader.ts`](../../../shared/amf3Reader.ts) (strict AMF3 decoder) |
| **Protocol reference** | [`docs/EUNITY_PROTOCOL.md`](docs/EUNITY_PROTOCOL.md) — the byte-level notes |

The AMF3 **writer** is [`shared/amf3Writer.ts`](../../../shared/amf3Writer.ts), shared with
fake-mychart, so a request frame and the fake's answer are built by one encoder.

**No browser is involved.** The pipeline is pure HTTP.

## The pipeline

| # | Step | Where |
| --- | --- | --- |
| 1 | `POST /api/report-content/LoadReportContent` — the report HTML | MyChart |
| 2 | Extract `data-fdi-context` (`{fdi, ord}`), or parse `fdiLink.redirectUrl` | — |
| 3 | `GET /Home/CSRFToken` | MyChart |
| 4 | `POST /Extensibility/Redirection/FdiData?fdi=…&ord=…` → `{url: "https://<sts>/…"}` | MyChart |
| 5 | Follow the SAML chain: STS → redirect endpoint → `selfauth` → the eUnity server | eUnity |
| 6 | `POST <context>/AmfServicesServlet` — `StudyService.getStudyListMeta` | eUnity |
| 7 | `POST <context>/CustomImageServlet` — pixel data, per instance | eUnity |
| 8 | Sort the slices anatomically, decode, encode | local |

Step 5 yields a `CLOAccessKeyID` in the URL and a `JSESSIONID` cookie. The
servlet context is the viewer's path before `/viewer`: `/e` for
`/e/viewer`, `/eUnity` for `/eUnity/viewer`, and empty for a root-hosted
viewer.

## The things that bite

- **`getStudyListMeta` is mandatory.** Without it `CustomImageServlet` answers **403**. The
  AMF call is what initializes the server-side study session, not just a metadata read.
- **AMF3 member names and order are exact.** `AmfServicesMessage`'s sealed members are
  `messageID`, `messageType`, `body` — **in that order** — and `AmfServicesRequest`'s are
  `service`, `method`, **`parameters`** (not `args`; `args` returns `code=1`). The parameter
  is a `StudyListRequest` **Externalizable** object, not a string array. Verified by
  byte-for-byte comparison against captured browser traffic.
- **`patientId` is `<MRN>$$$<SITE>`** — three dollar signs.
- **CT scans need a second AMF call.** Some studies live under a different
  `serviceInstance` than the one the viewer URL carries. The browser does a **two-phase
  init**: call once with the viewer's value, read the *real* `serviceInstance` out of the
  response, then call again with it and use it for every `CustomImageServlet` request.
  Skipping phase two is why CT returned 403 while X-rays worked.
- **`image/CLJPEG` is not served** — the server answers `CLOERROR`. Only CLHAAR and CLWAVE
  work. The browser nonetheless *offers* `image/CLWAVE;image/CLHAAR;image/CLJPEG` in its
  `contentType`, and so does this scraper.
- **`CLOAccessKeyID` tokens are single-use and SAML URLs expire in one to two minutes.**
  Treat the URL like a credential; it is dead by the time anyone reads it out of a log.
- **`node-fetch` fails the SAML `selfauth` hop** on TLS fingerprinting. Use
  `globalThis.fetch` (undici) — which is what [`scrapers/http.ts`](../../http.ts) does.
- **The SAML chain includes a JavaScript redirect** at the `redirecttoviewer` page, not an
  HTTP 302.
- **Not every instance exposes images at all.** Some health systems serve reports only.

## Getting the UIDs right

**Every image has its own series UID.** The AMF parse may report several instance UIDs under
what looks like one series, but the viewer treats each `(seriesUID, objectUID)` pair as a
separate image request: a network capture shows three `CLOWRAPPER` requests with three
**different** series UIDs, each with `frameNumber=1`, and asking for the same series UID with
different object UIDs returns a ~217-byte error. The `level` parameter also varies per series
(0, 3, 4), not just per progressive refinement step. So each entry's own UID pair is used
as-is; nothing is grouped by series UID.

This is why [`shared/amf3Reader.ts`](../../../shared/amf3Reader.ts) exists and why it is **strict**. The response is
parsed *structurally* — Study → Series → Image — rather than by scanning the binary for
UID-shaped strings and guessing. The guessing broke on Mass General Brigham multi-slice
studies, where a series' `frameOfReferenceUID` was mistaken for the series UID and every
download came back `CLOERROR "Failed to find image in any supplied providers"`. A mispaired
UID triple is answered with `CLOERROR`, never a 4xx, so a wrong guess looks like an empty
study.

There is **one** AMF3 reader in the repo and no lenient mode. Resilience belongs at the call
site: a throw here falls back to the heuristic UID scan, because a misdecoded UID must
surface as an error rather than as a plausible-but-wrong download request.

## Downloading a study

- **Every instance in the study is downloaded**, and junk responses are skipped. eUnity's
  instance list can lead with **pseudo-instances** (the viewer's `SeriesSelector` entries)
  that answer every pixel request with a ~226-byte `CLOERROR`, and some pairings from the
  positional parse are invalid and fail the same way. A study where *every* instance fails
  reports an error rather than a silent empty result.
  **Do not cap by taking the first N instances:** on a `SeriesSelector`-led study the first
  N are all junk, which returns zero images and zero errors.
- **Slices come back in anatomical order.** Instances download in parallel batches, so raw
  completion order is meaningless. Every multi-slice series is re-sorted before returning:
  [`sortByPatientPosition.ts`](../clo-image-parser/sortByPatientPosition.ts) reads each CLO
  wrapper's `calibration.orientation.positionPatient`, picks the axis the series travels
  along, and sorts by it — so a CT or MRI stack is walked the way the scanner swept it, in
  every client and in the CLI's numbered filenames.
- `CLOWRAPPER` returns metadata plus pixel data; `CLOPIXEL` returns progressive refinement
  levels for maximum quality.
- **The pipeline is modality-agnostic.** X-ray, CT and MRI are all the same CLO format;
  nothing needs special-casing by modality or by study name.
- **Fallback: the viewer's own JPEGs.** When the CLO path fails (study params not found,
  AMF init fails, or no series parsed), `downloadViewerPictures` reads the viewer page the
  SAML chain already fetched for
  `<img src="wado/?requestType=XERO&studyUID=…&seriesUID=…&objectUID=…">` tags
  (`parseWadoUrls`) and fetches each through `scraperFetch` with the chain's cookie jar and
  the viewer page as `Referer`. Each answer must be a JPEG (`FF D8`) of at most 4 MB. The
  images arrive as `jpegData` instead of `pixelData`, at the viewer's resolution (one
  picture per series, not every slice), which is why this is only a fallback.
  `studyImageToBitmap` turns either form into the grayscale bitmap every client encodes.
  The fallback was measured on a root-hosted Xero viewer: the SAML chain followed a
  `308`, the final landing page returned HTTP 500 unless the request carried a current
  browser's headers (see `EUNITY_BROWSER_HEADERS`), and the page named eUnity only
  through its `wado/?…seriesUID=…` markup. Xero serves `/AmfServicesServlet` without
  the `/e` prefix and carries study params in `model.POSTURL`, with no
  `serviceInstance`; the servlet attempt still fails and falls through to the
  viewer JPEGs. fake-mychart does not serve
  `wado/` and no integration test covers the fallback, so keep a capture of a real
  instance before changing that path.

## Not exposed — dead ends already probed

Don't spend a session rediscovering these:

- **DICOMweb is not available.** `WADO-RS` (`/e/wado-rs/studies/…`) and `WADO-URI`
  (`/e/wado?requestType=WADO&…`) both **404**. The proprietary AMF + `CustomImageServlet`
  pair above is the only way in.
- **`POST /e/audit` is logging.** It serves no images.
- **There is no server-side JPEG endpoint.** The viewer's export is entirely client-side,
  rendered by its WASM decoder onto a canvas.
- **MyChart's own `imageStudies` array is `[]` even when images exist.** The viewer link
  lives in the report HTML (`data-fdi-context`) or in `fdiLink.redirectUrl`, not in the API
  JSON — which is why the FDI extraction in [`imagingViewer.ts`](imagingViewer.ts) exists.
- **`CustomImageServlet` without the AMF init is a 403**, and **`image/CLJPEG` is a
  `CLOERROR`** — both covered above.

## Other viewers

`downloadImagingStudyDirect` **supports eUnity and nothing else.** Steps 3 to 7 of the
pipeline above — the viewer URL parse, the AMF3 servlet, CLO pixel data — are one vendor's
proprietary protocol, and no other viewer shares any of it.

An organization on another viewer has to be *distinguishable* from a download that failed,
because the two call for opposite handling: the first is terminal and the fallback is to hand
the user the (single-use, ~1–2 minute) SAML URL so they open the images in a browser
themselves; the second is worth retrying. So the handoff has three outcomes, not two:

| `followSamlChain` | `DirectDownloadResult` | Means | Caller should |
| --- | --- | --- | --- |
| `kind: 'eunity'` | `images` non-empty | a viewer we can read | — |
| `kind: 'unsupported'` | `unsupportedViewer` set | the chain **completed** somewhere that isn't eUnity | **not retry**; offer the viewer link |
| `null` | `errors` set, `unsupportedViewer` unset | the chain **did not complete** — non-2xx hop, redirect with no target, network error, step limit | retry |

That split is the contract, and it does not depend on recognising the vendor:
[`imagingViewerVendor.ts`](imagingViewerVendor.ts) puts a *name* on the viewer where it can
(`eunity`, `nilread`, `pureweb`, else `unknown`), but `unknown` is just as unsupported. `vendor` is a
label for the message a user reads, never a claim about a protocol.

`UnsupportedImagingViewer` carries the viewer's **origin only**. The full viewer URL is a
credential and can carry an accession number and an MRN, and these strings reach Sentry.

### NilRead — out of scope, and why

[Hyland NilRead](https://www.hyland.com/en/solutions/products/nilread) is the other viewer
that turns up behind MyChart imaging pages. **Nothing in this repo has ever talked to a
NilRead server.** Support was investigated and deliberately not attempted:

- **There is no public protocol documentation.** Hyland's product page advertises
  "standards-based APIs" but names no endpoint, standard or docs site. The OnBase
  integration guide configures the viewer by *server hostname* plus a **shared secret** that
  must match the NilRead server's — i.e. the launch URL is signed or encrypted by the EMR
  side, which is the opposite of a documented client API.
- **Public deployments confirm only the shape of the handoff**, not its protocol: a NilRead
  instance serves a viewer and its help bundle under a `/Read/` path on its own host (UNC
  Health publishes one at `imaging.unch.unc.edu/Help/Read/…`), and the published patient
  guidance at organizations using it tells patients to open the images in a browser. That is
  the entire externally visible surface.
- **Whether image bytes are fetchable at all is unknown.** eUnity's are, but only through a
  reverse-engineered binary protocol, and its *own* DICOMweb endpoints (`WADO-RS`,
  `WADO-URI`) 404 — see [Not exposed](#not-exposed--dead-ends-already-probed). A
  zero-footprint viewer rendering client-side is just as likely here.

Doing it would need, in order: an account at an organization that serves imaging through
NilRead; a capture of that viewer's own post-SAML network traffic; a decision on whether
pixel data comes over HTTP in a format we can decode or only onto a canvas; and a
fake-mychart stand-in built from those captures. Steps two onward are the eUnity effort over
again, and step one cannot be substituted — fixtures and inference are exactly what the
repo's [verify-against-reality rule](../../../CLAUDE.md) forbids modelling a contract from.

Until someone has that account, the useful answer is the one above: a consumer is told
plainly that the organization's viewer is unsupported, and can offer the viewer link instead.

## Response format

`CLOHEADERZ01` magic + zstd-compressed Haar wavelet data, with zlib-compressed AMF3 metadata
in the wrapper. Decoding is [`../clo-image-parser/`](../clo-image-parser/).

## What is deliberately not here

The viewer's own export path — load eUnity in a headless browser and read
`canvas.toDataURL('image/jpeg', 1.0)` off its WASM renderer — works, and was how this
started. It is gone: it needs a live browser, it is slow, the viewer is Dart-compiled so
`element.click()` does not fire its event handlers (only real `page.mouse.click(x, y)`
does), and driving its series tray was never reliable. The pure-HTTP pipeline above replaced
it. See [`../clo-image-parser/CLO_TO_IMAGE_WASM_APPROACH.md`](../clo-image-parser/CLO_TO_IMAGE_WASM_APPROACH.md)
for the options that were weighed.
