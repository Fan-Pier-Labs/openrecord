# Changelog

## Unreleased — `RawResponse` says what captured it

Every envelope now carries `version`, the library release that captured it, and `mychartBuild`,
the MyChart web build that answered: the `core-4-header` bundle hash on its login page, which names
no release but is the same for every instance on one build. Both are metadata beside `requests`;
no record changed. Both are optional on the type, because an envelope stored by 2.4.0 or earlier
has neither. A processor reads an envelope from any release; what it does when one lacks a request
is in `docs/processor-layer-proposal.md`.

## Unreleased — billing that redirects to Home is an error, not "nothing owed"

On an instance that redirects `/Billing/Summary` to its Home page, `getBillingHistory` returned
`{ totalDue: 0, accounts: [] }` and `getInsuranceBenefits` an empty list, because Home has no
billing cards to parse. Both now throw the new code `MYCHART_ACTIVITY_NOT_SERVED`: the account or
organization does not offer the activity, and nothing was read.

## Unreleased — cancelling appointments

`cancel_appointment`, everywhere: cancels an upcoming appointment MyChart lets the patient cancel
online, through the same cancel page and request MyChart's Cancel button uses, and reads Upcoming
Visits back to confirm it is gone. Appointments MyChart links to it are left booked and listed. In
the library: `cancelAppointment` and `client.cancelAppointment`. `get_upcoming_visits` now carries
each visit's `CanDirectlyCancel`.

## Unreleased — booking and rescheduling appointments

Four capabilities, everywhere: `get_scheduling_options` (who the patient can book online, and for
what), `get_appointment_slots` (open times, or with `reschedule_csn` the times an appointment can
move to), and the writes `schedule_appointment` and `reschedule_appointment`. Both writes re-find
the slot, hold it, have MyChart review it, book it, and read Upcoming Visits back as the receipt.
In the library: `getSchedulingOptions`, `getAppointmentSlots` (each with `fetch…Raw` and
`process…`) and `scheduleAppointment`. New codes: `MYCHART_SLOT_UNAVAILABLE`,
`MYCHART_SCHEDULING_REFUSED`, `MYCHART_SCHEDULING_QUESTIONS_REQUIRED`,
`MYCHART_SCHEDULING_DETAILS_REQUIRED`. `get_upcoming_visits` now carries each visit's
`CanReschedule`.

## Unreleased — every read is `fetchXRaw`, `processX` and `getX({ mode })`

Each read now has a pure `processX(raw, mode = 'json')`, such as `processMedications`. It turns an
envelope from `fetchXRaw` into `json`, `standard` or `concise` with no session, so an envelope
stored earlier can be processed later. Each getter (`getMedications`, `pastVisits`, …) takes a
`mode` and is `fetchXRaw` then `processX`. `mode: 'raw'` is deprecated: it returns the envelope and
logs a warning; call `fetchXRaw` instead. With no `mode`, getters return the standard object as
before. `ModeOption`, `ModeOutput`, `OUTPUT_MODES` and `OutputMode` are exported.

## Unreleased — `downloadDocument(request, documentId)`

Downloads a Document Center document from a signed-in `MyChartRequest`, like
`downloadMessageAttachment`, so a caller that signed in with `machineLogin` or `humanLogin` no
longer has to serialize the session into a `MyChartClient` just to call `client.downloadDocument`.
`DocumentFile`, its return type, is exported too.

## Unreleased — `setTelemetry('enabled' | 'disabled')`

Turns the library's usage events off (or back to the default) for the current process, without
writing `~/.openrecord.json`. `'enabled'` doesn't override `MYCHART_CLI_TELEMETRY_DISABLED` or a
saved opt-out.

## Unreleased — `ensureAccountOwnerIsSelected(request)`

Makes the account holder's own record the active one, for a caller that must only ever read their
chart. It returns when that record is active (or the account reaches no other), switches back to
it when a family member's is, and throws the new `MYCHART_ACCOUNT_OWNER_NOT_SELECTED` when the
switch didn't land or the portal can't tell. An error that already has a code
(`MYCHART_PROXY_DISCOVERY_FAILED`, `MYCHART_SESSION_EXPIRED`) passes through. Also
`client.ensureAccountOwnerIsSelected()`.

## Unreleased — `acceptTerms` is gone (breaking)

Every login accepts MyChart's Terms & Conditions again, with no opt-out. The `acceptTerms` option
on `MyChartClient.connect*`, the login functions, `machineLogin` and `humanLogin` is removed, along
with the `terms_not_accepted` state, the `termsPresented` flag and the `MYCHART_TERMS_NOT_ACCEPTED`
code.

## Unreleased — `setupPasskey` confirms an unclear registration

When `CreatePasskey` answered 200 with no sign it worked, `setupPasskey` logged "may have failed"
and returned the credential anyway. It now reads the passkey list back and throws a
`CredentialSetupError` with `MYCHART_WRITE_NOT_CONFIRMED` when the list doesn't show the new
passkey. A list that can't be read still returns the credential, as before.

## Unreleased — `MyChartErrors`: each error code by name

`MyChartErrors.UNSUPPORTED_HOST` is `'MYCHART_UNSUPPORTED_HOST'`, and so on for every code in
`MYCHART_ERROR_CODES`. A consumer that branches on a code compares against it instead of a string
literal, so TypeScript catches a misspelled name. Frozen; built from the same list.

## Unreleased — `downloadDocument` failures carry their codes

`downloadDocument` rethrew a document lookup's failure without its code, so a caller could only
tell a view-only document from a missing one by its message. Each now carries the code of the
failure it caught: `MYCHART_NO_SUCH_DOCUMENT`, `MYCHART_DOCUMENT_NOT_RELEASED` or
`MYCHART_DOWNLOAD_FAILED`, as `docs/error-codes.md` lists them. Messages are unchanged.

## Unreleased — `isOnAccountHolder(request)` says whose chart a session is on

`true` on the account holder's own record (and on an account that reaches no other), `false` on a
family member's, `null` when the portal can't tell. It settles what a login's
`activePatient.isAccountHolder` leaves null, which on most instances is every login, without a
caller combining `checkProxyContext`'s `targets`, `active` and `determinedBy` itself. Also on the
client as `client.isOnAccountHolder()`. Read-only; throws `ProxyDiscoveryFailedError` when no
surface answered.

## Unreleased — `setKeepAlive(false)` turns the keepalive off for the process

The shared keepalive enrolls every session after its first successful request, including a session
returned by `machineLogin` or `humanLogin`, and pings it every 30 seconds until the hospital ends
it. A server that signs in, reads and leaves had no way to opt out short of building every session
through `MyChartClient` with `keepalive: false`. `setKeepAlive(false)` stops the interval, drops
the sessions the keepalive enrolled on its own, and enrolls nothing after. Sessions a client stored
itself stay stored. It is off only when you call it; the default is unchanged.

## Unreleased — the CLI no longer reads browser saved passwords (breaking)

`--read-login-from-browser` is gone, and so is the browser scan behind `--host` with no other
credentials and the interactive "scan browsers" choice. `--host` alone now signs in with the saved
passkey and otherwise asks for `--user`/`--pass`. npm's publish-time malware scan blocks a package
that decrypts browser password stores, so that code now ships only in the Claude Desktop extension,
which is also the only place `import_browser_passwords` and `connect_imported_account` remain:
`mychart-cli mcp` no longer offers them. The `node-sqlite3-wasm.wasm` file left the package with it.

## Unreleased — `MyChartClient` says which chart it connected to

`connect` and `connectWithPasskey` report `activePatient` on a `connected` result — the active
record's `isAccountHolder`, its id, and the patient's name, DOB and MRN — read off the page the
login had already fetched, so an unattended pull that must only ever store the account holder's
own records can check before it writes anything, without a second request. The same object is on
the client as `client.activePatient`, which is where a login finished after a 2FA challenge
reports it: `complete()` resolves to the client itself, and changing that return would have broken
every existing caller. `ActivePatient` is exported.

**`null` is "the portal did not say", not "no proxy access".** A login that ends somewhere other
than `/Home`, and an instance that writes its patient selector in markup we don't recognise, both
read as all-nulls — so a caller that must not write one person's records against another refuses
on `null` exactly as it does on `false`. The login spends no request beyond itself, so settling a
`null` is the caller's own call: `client.discoverProxyTargets()` returns `[]` only when a surface
answered and the account reaches no other chart, and throws `ProxyDiscoveryFailedError` when none
answered.

What is verified and what is not: that a fresh session starts on the account holder's own record is
**believed, not confirmed** against a live proxy-capable instance, which is why this is reported
rather than promised. On the one live instance probed it has to be settled — its `/Home` names the
records without saying which one is active. And `client.activePatient` is what the login read, not
a live answer: `fromSerialized` never logged in and reports all nulls, and a silent re-login
mid-session does not refresh it. See
[login modes](../../docs/login-modes.md#which-chart-the-session-landed-on).

## Unreleased — an unsupported image viewer is distinguishable from a failed download

`downloadImagingStudyDirect` speaks one vendor's protocol — **eUnity** — and MyChart hands imaging
off to whichever viewer the organization bought. An organization on another one (NilRead, say) came
back as the error `Failed to follow SAML chain to eUnity`, which a consumer cannot tell from a
transient failure. The two want opposite handling: an unsupported viewer is permanent and the
fallback is to hand the user the study's own short-lived viewer link, while a failure is worth
retrying.

`DirectDownloadResult` and `StudyImagePayload` now carry `unsupportedViewer` —
`{ vendor, viewerOrigin, message }` — set only when the imaging handoff **completed** on a viewer
that is not eUnity. A transient failure leaves it unset and reports in `errors`, as before. Also
`detectImagingViewerVendor(url, body?)`, `describeImagingViewerVendor(vendor)`,
`SUPPORTED_IMAGING_VIEWER_VENDOR` and the `ImagingViewerVendor` / `UnsupportedImagingViewer` types.
`followSamlChain` returns a discriminated `ImagingViewerHandoff` rather than a session-or-null.

The signal does not depend on recognising the vendor: `vendor` is `'nilread'` or `'unknown'`, a
label for the message a user reads and never a claim about a protocol. **NilRead is not supported**
and nothing here has ever talked to a NilRead server — what it would take is written up in
[scrapers/myChart/eunity/README.md](../../scrapers/myChart/eunity/README.md#other-viewers).

`viewerOrigin` is the origin alone, and the "could not extract study params" error no longer
carries the full viewer URL: that URL is a single-use credential and can carry an accession number
and an MRN, and these strings reach logs.

## Unreleased — `RawResponse` and `RawRequestRecord` are exported, and the envelope is a contract

The types the `fetch…Raw` family returns are now exported, so code that stores or post-processes an
envelope can name them instead of redeclaring the shape.

With that, the record's shape is a documented contract: **it holds the request and the response
payload, and nothing else — no transport credentials, and no request or response headers.** An
envelope written to long-term storage will not start carrying `Cookie` or `set-cookie` on a version
bump. Every future addition is payload of the same kind and gets a line here. If headers are ever
wanted for debugging they go behind an explicit opt-in on the call, so the default stays safe.

## Unreleased — imaging downloads survive a missing `sharp`

`sharp` became optional in the previous release, which left `download_imaging_study` failing
outright on an install without it. The CLI now picks its JPEG encoder once per study: sharp when
it loads, `jpeg-js` when it doesn't, with a warning saying which. Both encode at quality 100, so
the fallback costs no image quality; the file sizes differ only because the encoders do.

Only JPEG has a pure-JS encoder; PNG, TIFF, WebP and AVIF still need sharp. The MCP server and the
Expo app already encoded with `jpeg-js` unconditionally and are unchanged; a new test fails the
build if anything under the MCP server starts reaching a sharp-backed exporter, which would bake a
native binary into the `.mcpb` bundle.

## Unreleased — a registered passkey is named, so the patient can find it

`setupPasskey(req, name)` takes the name the patient sees in MyChart's own security settings, and
every client registers as `OpenRecord` unless it passes its own (`register_passkey --arg name="…"`,
`client.setupPasskey(name)`). Without it MyChart names the credential itself — "Passkey 2" — which
a patient auditing their account cannot tell from the passkeys they added on a phone or a laptop,
and so cannot confidently revoke.

Registration itself accepts no name: `CreatePasskey` takes only the attestation and
`indexForDefaultName` (9 live instances, both captured web builds). `RenamePasskey` is the only
way to set one, so this is a second request after registration, and if it fails the passkey is
still returned with MyChart's default name. Also `renamePasskey(rawId, newName)` and
`PASSKEY_NAME_MAX_LENGTH`.

Two things to know, both exercised against a real account rather than inferred: the server
**truncates a name to 50 characters** silently, and it answers `{success:true}` to a `rawId` the
account does not have — so `renamePasskey` returning `true` is not proof that anything was
renamed. Read `listPasskeys` back if you need one.

## Unreleased — credential setup says why it failed, in a code

`setupPasskey` returned a bare `null` for a failed CSRF step, a non-200 from either endpoint and
creation options with no challenge alike, and `register_passkey` characterised that null itself:
*"Some instances disable passkey registration from the patient portal."* On the one instance where
that message was seen it was untrue twice over — the CSRF step had failed, and the passkey
registered on the next attempt.

So `setupPasskey` now returns `PasskeyCredential` and **throws** a coded error instead:
`MYCHART_NO_VERIFICATION_TOKEN` for the CSRF step, `MYCHART_HTTP_ERROR` (with `status` and `path`)
for a non-200, `MYCHART_PASSKEY_CHALLENGE_FAILED` for a 200 with nothing to sign,
`MYCHART_CREDENTIAL_SETUP_UNSUPPORTED` for a host behind its own login portal. `SetupTotpResult`
gains `code`, set on every failure, including the new `MYCHART_TOTP_ALREADY_ENABLED`; its 403-is-a-
dead-session guess is gone, and a 500 from the 2FA-settings read is now a retryable
`MYCHART_HTTP_ERROR` rather than a permanent verdict that the host offers no authenticator setup.
Nothing claims the instance disables registration — no instance has been observed doing so.
[docs/error-codes.md](../../docs/error-codes.md#credential-setup).

Callers that checked `setupPasskey()` for null should catch instead; `myChartErrorCode(err)` reads
the cause.

## Unreleased — `sharp` loads on the first image conversion, not at import

Importing `mychart-cli` no longer loads `sharp`. It is a native module with per-platform prebuilt
binaries, and the entry point re-exports every image exporter, so every consumer paid for the load
— including the many that only read chart text. A `sharp` that can't load on the runtime platform,
the usual container build/runtime mismatch, now fails on the imaging call instead of at import.

`sharp` is also an `optionalDependency` now, so an install that can't build it no longer fails
the whole install. The five `sharp`-backed encoders throw a `DetailedError` naming `npm install
sharp` and the pure-JS alternative when it isn't there; decoding and `convertCloToJpgPureJs` /
`convertBitmapToJpgPureJs` never needed it.

No API change: every exporter was already `async`.

## Unreleased — `discoverProxyTargets` throws instead of returning `[]` when it cannot tell (breaking)

`[]` used to mean two opposite things: *this account reaches no other chart*, and *discovery did
not land*. A caller deciding whether it is reading the account holder's own record read the second
as the first — `targets.some(t => t.isSelected && !t.isSelf)` is false for an empty list — and went
on reading.

Now `[]` means only the first. When no discovery surface answers, `discoverProxyTargets` throws
`ProxyDiscoveryFailedError` (exported; `code: 'MYCHART_PROXY_DISCOVERY_FAILED'`, and `.reasons`
lists what each surface did, statuses only, never page text). `SessionExpiredError` still comes
through untouched.

| Was | Now |
| --- | --- |
| `const targets = await discoverProxyTargets(req).catch(() => [])` | Let it throw, or catch `ProxyDiscoveryFailedError` and treat it as *unknown*, never as *none* |

A surface "did not answer" when: `/ProxySwitch` failed, answered a non-success status or Epic's
error page, answered something that is not the proxy payload, or listed records none of which could
be read; or `/Home` came back as an error page, or carried the proxy selector markup with no record
readable from it. A healthy `/Home` with no selector markup at all still means *no proxy access*, so
single-patient accounts on instances that do not serve `/ProxySwitch` are unaffected.

Also exported: `checkProxyContext(req, patient?)` and `MyChartClient.checkProxyContext(patient?)`,
which answer *which record is the portal on* directly — `{ current, active, determinedBy }`, where
`determinedBy: 'unknown'` says `active` is not evidence — rather than leaving a caller to infer it
from `isSelected` over a list that carries no selection flag at all on one discovery surface.

## Unreleased — a login outcome says whose chart the session is on

`machineLogin` / `humanLogin` now report `activePatient` on every `logged_in` outcome, and the new
`ActivePatient` type is exported. A consumer whose rule is "only ever store the account holder's
own records" had to spend a second request — `discoverProxyTargets` or `verifyActiveProxyTarget` —
after every single login to find out whether it was allowed to write what it had just read.
MyChart's active patient is server-side session state, so there was nothing on the session object
to consult. The login's own landing page already carries the answer, and we were throwing it away.

Every field is nullable and the nulls are load-bearing: `isAccountHolder: null` means the portal
did not say which record is active, **not** that there is no proxy access. A caller that must
not read the wrong family member's chart treats `null` as "don't know" and checks, rather than as
"it's fine". The login spends no request beyond itself to fill a null: a caller that needs one
settled calls `discoverProxyTargets`, whose `/ProxySwitch` JSON marks the active record and the
account holder's own.

What one real instance actually served, probed rather than inferred: `POST …/Login/DoLogin`
redirects to `/Home` and the full page comes back, print header included, so `name`, `dob` and
`mrn` populate for free. But that instance names the accessible records in a script payload with
**no selection flag and no self flag of any kind** — so `isAccountHolder` and `recordId` came back
`null`, and a caller there has to call `discoverProxyTargets` to settle them.

Additive for anyone reading an outcome. Breaking only for code that *constructs* a `logged_in`
outcome — the field is required, not optional, because a caller silently receiving `undefined`
would read it as "no proxy access" and write the file.

## Unreleased — `getMyChartSite(hostname)`: exact host lookup

The directory entry for one host, or `null` when it isn't listed — exact, with no ranking, no
limit and no request. Takes a bare host or a login URL, ignoring case, port, trailing dot and
userinfo; for a host serving several tenants it returns the host's own portal. Reads the same
list `searchMyChartDirectory` reads. Also `MyChartClient.getMyChartSite`.

A search cannot answer this: it ranks by name and truncates, so search-then-find-the-exact-host
comes back empty — indistinguishable from *not listed* — once more entries than the limit outrank
the host under its own name.

## Unreleased — `mychart-cli mcp`: OpenRecord's MCP server for any MCP client

`npx -y mychart-cli mcp` runs the same stdio MCP server as the Claude Desktop extension — every
capability as a tool, plus in-chat sign-in, 2FA and passkeys — so Claude Code, Cursor, VS Code and
other MCP clients can use it. Saved accounts are shared with the extension. See
[docs/mcp.md](docs/mcp.md). Adds `@napi-rs/keyring` (native) as a dependency, for the OS keystore.

## Unreleased — `hospital-info` is a registry capability (breaking for its CLI flags)

`get_hospital_info` is now a `public` capability, so `--action get_hospital_info` works like any
other and the library has `MyChartClient.getHospitalInfo(hostname, options)`. `--host <h> --action
hospital-info` still works.

| Removed | What to do |
| --- | --- |
| `--arg providers=false` | `--arg include_providers=false` |
| `--arg billing=false` | `--arg include_billing=false` |
| `--local` for `hospital-info` | Nothing: localhost and dotless hosts are read over http, as at login. |

## Unreleased — `silentLogin` split into `machineLogin` and `humanLogin` (breaking)

| Removed | What to do |
| --- | --- |
| `silentLogin` | `machineLogin`: same ladder, never makes MyChart send a 2FA code. A 2FA wall it can't answer is now `{ state: 'needs_human' }`, not `failed`. |
| `SilentLoginParams`, `SilentLoginOutcome` | `StoredLoginParams`, `MachineLoginOutcome` |

Added: `humanLogin` (may send a code; on `need_2fa` it returns the pending `mychartRequest` to
finish with `complete2faFlow`) and `HumanLoginOutcome`. `wireSilentReauthentication` now runs
`machineLogin`. Before this change a renewal on an account with no TOTP secret sent a code that
nothing could use.

## 2.2.0 — search reads a refreshed list instead of fetching (breaking)

`searchMyChartDirectory` no longer fetches Epic's directory. It searches the result of the
refresh that builds the package's checked-in list: Epic's directory with every login URL checked
and corrected. Until you run a refresh it searches the checked-in list, and says `source: 'bundled'`; after,
`source: 'refreshed'` (it was `'live'`), with `refreshedAt` saying when that refresh ran.

| Removed | What to do |
| --- | --- |
| `directoryUrl` and `mediaBase` on `MyChartDirectorySearchOptions` | Pass them to `refreshMyChartDirectory(directory)` instead. |
| `DIRECTORY_CACHE_TTL_MS` | `DIRECTORY_REFRESH_INTERVAL_MS`: how often to call `refreshMyChartDirectory()`, which takes minutes, so call it in the background. |

Added: `refreshMyChartDirectory`, `useRefreshedMyCharts`, `listMyCharts`, and `directoryUrl` and
`down` on `MyChartInstanceSeed`.

Error messages no longer carry chart data. Where one used to name a family member, a document, a
provider or what MyChart's page said, the error is now a `DetailedError`: its `message` leaves that
out and `detailedMessage` holds the old text. Show `detailedMessage(err)` (exported) to users.

`BillingNotFullyLoadedError` is also gone. A billing read whose paged-out charge rows don't all
load no longer throws: it returns every row that did load, lists the rest per account under
`unloadedVisits`, and says so in a new top-level `notice`. Check `notice` where you caught the
error.

## 2.0.0 — withdrawn exports (breaking)

Two functions are gone from the public surface. Both removals are deliberate, and neither has a
drop-in replacement, which is why this is a major release rather than a patch.

| Removed | Why | What to do |
| --- | --- | --- |
| `requestMedicationRefill` | The capability it wrapped is now declared **not implemented**. Its request body was never confirmed against a real MyChart, and the field it posted (`medicationKey`) is one only the test server has ever recognised. A refill request that silently never reaches the pharmacy is worse than none. See `scrapers/myChart/chart/medications/REFILL.md`. | Ask the patient to request the refill in MyChart directly. `runCapability('request_refill')` still resolves and returns a notice saying the same. |
| `base64UrlEncode`, `base64UrlDecode` | The hand-rolled codec they wrapped was replaced by `js-base64`, which does the same job correctly. | Depend on [`js-base64`](https://www.npmjs.com/package/js-base64) directly. |

`RefillRequestResult` goes with the first of those.

## 1.0.0 — the processor layer (breaking)

Every read function now returns the **standard object**: MyChart's own field names and casing,
derived fields under new names, and markup only in `raw`. The projected types the 0.x line
exported are gone. These are the renames a 0.x consumer will hit:

| 0.x | 1.0 |
| --- | --- |
| `Medication`, `MedicationsResult` (`medications[]`, `commonName`, `isRefillable`, `medicationKey`) | `PrescriptionStandard`, `MedicationsStandard` (`prescriptions[]`, `patientFriendlyName.text`, `refillDetails.isRefillable`, `id`) |
| `Flowsheet`, `VitalReading` (`date`, `units`) | `FlowsheetStandard`, `VitalReadingStandard` (`instantTakenIso`, row `unitsDisplayName`) |
| `MedicalHistoryResult` (`familyHistory`) | `MedicalHistoryStandard` (`familyHistoryAndStatus`, plus `socialHistory`) |
| `ConversationThread`, `ThreadMessage` (`conversationId`, `messageId`, `sentDate`, `messageBody`) | `ConversationThreadStandard` (`hthId`, `wmgId`, `deliveryInstantISO`, `bodyText`) |
| `GetVisitNotesResult`, `VisitNote` (`lrpId`, `notes[]`, `hnoId`, `hnoDat`, `providerName`) | `VisitNotesStandard` (`lrpID`, `noteList[]`, `hnoID`, `hnoDAT`, `provider.name`) |
| `NoteContent` (`contentHtml`) | `NoteContentStandard` (`reportContentText`) |
| `LetterDetailsResponse` (`bodyHTML`) | `LetterDetailsStandard` (`bodyHTMLText`) |
| `CareTeam`, `CareTeamMember` (`members[]`, `name`, `relation`) | `CareTeamStandard` (`ProvidersList[]`, `Name`, `Relation`) |
| `LabTestResultWithHistory[]` | `LabResultsStandard` (`orders[]`), abnormal flag gone (raw only) |
| `ImagingResult[]` (`fdiContext`, `samlUrl`) | `ImagingResultsStandard` (`orders[]`, `image_id`) |
| `BillingAccount[]` | `BillingStandard` (`accounts[]`, merged `visits[]`) |
| `upcomingVisits()` / `pastVisits()` containers (`List`, `InProgressVisits`, …) | `UpcomingVisitsStandard` / `PastVisitsStandard` (`visits[]`, `status`, `instantISO`) |
| every other `get…()` array | `{ <listName>: [...] }` with MyChart's list name |

A missing verification token throws `MissingVerificationTokenError` instead of returning an empty
result. `runCapability(id, { mode })` selects `raw`, `standard`, `concise` or `json`.
