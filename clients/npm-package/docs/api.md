# Library API reference

`mychart-cli` is also a library. Import it and you get the same scraper engine the CLI, the
Claude Desktop extension and the mobile app run on, with full TypeScript types.

```ts
import { MyChartClient } from 'mychart-cli';
```

It ships ESM and CommonJS builds with `.d.ts` for both, and needs Node 18 or newer (Bun works
too). Everything runs in your process, and requests go straight from your machine to the MyChart
portal.

- [Choosing an entry point](#choosing-an-entry-point)
- [`MyChartClient`](#mychartclient)
  - [Connecting](#connecting) · [Session lifecycle](#session-lifecycle) ·
    [Running capabilities by id](#running-capabilities-by-id)
  - [Typed methods](#typed-methods) · [Family records](#family-records) ·
    [Account security](#account-security)
  - [Public lookups](#public-lookups-no-account)
- [Errors](#errors)
- [Imaging and CLO image conversion](#imaging-and-clo-image-conversion)
- [Lower level: raw scraper functions](#lower-level-raw-scraper-functions)
- [Raw responses and processors](#raw-responses-and-processors)
- [The capability registry](#the-capability-registry)
- [Public health-system information](#public-health-system-information)
- [Directories: MyChart instances and the NPI Registry](#directories-mychart-instances-and-the-npi-registry)

## Choosing an entry point

| You want to… | Use |
| --- | --- |
| Read and act on one account from your own code | **`MyChartClient`** and its typed methods |
| Dispatch on a capability name you were handed (an AI tool call, a queue message, a CLI arg) | `client.runCapability(id, args)` |
| Build your own tool layer covering exactly what OpenRecord supports | `CAPABILITIES` + `executeCapability` |
| Total control of the request flow | The raw scraper functions with a `MyChartRequest` |
| Look up public data with no account | `MyChartClient.searchMyCharts` / `lookupNpi` / `searchNpiRegistry` |

## `MyChartClient`

A `MyChartClient` owns one signed-in MyChart session. It handles four things:

- **Keepalive.** While the client is open, it pings MyChart's keepalive endpoints every 30
  seconds, like the official web client. The timer is `unref`'d, so it never keeps your process
  alive on its own.
- **Silent renewal.** If the session expires mid-call, the client signs in again with the
  credentials you connected with, restores the active family-member record, and retries the call
  once.
- **Cookies and headers.** It keeps the cookie jar, CSRF tokens and browser-like headers MyChart
  expects.
- **Politeness.** At most 10 requests are in flight to one portal at a time, and each request
  has a 2-minute deadline.

You can't `new` a client. Use one of the factories below.

### Connecting

```ts
class MyChartClient {
  static connect(args: ConnectArgs): Promise<ConnectResult>;
  static connectWithPasskey(args: MyChartClientOptions & { credential: PasskeyCredential }): Promise<ConnectResult>;
  static fromSerialized(json: string, opts?: { keepalive?: boolean }): Promise<MyChartClient | null>;
  static totpCode(secret: string): Promise<string>;
}

interface MyChartClientOptions {
  hostname: string;               // e.g. 'mychart.example.org'
  protocol?: 'http' | 'https';    // default 'https'; 'http' is picked automatically for localhost / dotless hosts
  keepalive?: boolean;            // default true
  autoRenew?: boolean;            // default true — silent re-login on expiry
}

interface ConnectArgs extends MyChartClientOptions {
  user: string;
  pass: string;
  skipSendCode?: boolean;         // don't ask MyChart to send an email/SMS code (use with TOTP)
  totpSecret?: string;            // lets a silent re-login answer 2FA by itself
  trustedDeviceId?: string;       // Stanford Health Care only: a saved client.request.trustedDeviceId, skips 2FA
}

type ConnectResult =
  | { state: 'connected'; client: MyChartClient }
  | PendingTwoFa
  | { state: 'invalid_login'; error?: string }
  | { state: 'error'; error?: string };

interface PendingTwoFa {
  state: 'need_2fa';
  delivery?: { method: 'email' | 'sms'; contact?: string };  // where the code went (masked)
  sentAt?: number;                                            // epoch ms
  complete(code: string, opts?: { isTOTP?: boolean }): Promise<MyChartClient>;  // throws on a bad code
}
```

**Username and password.** Handle all four `state`s:

```ts
const result = await MyChartClient.connect({ hostname, user, pass });

if (result.state === 'invalid_login') throw new Error('Wrong username or password');
if (result.state === 'error') throw new Error(result.error);

const client =
  result.state === 'connected'
    ? result.client
    : await result.complete(await askUserForCode(result.delivery));
```

`complete()` throws on a rejected code, and the pending session stays usable, so you can call
`complete()` again with a corrected code. It never asks MyChart to send a new one.

**TOTP (authenticator app).** If you hold the account's TOTP secret, no human is needed:

```ts
const result = await MyChartClient.connect({ hostname, user, pass, totpSecret, skipSendCode: true });
const client = result.state === 'connected'
  ? result.client
  : result.state === 'need_2fa'
    ? await result.complete(await MyChartClient.totpCode(totpSecret), { isTOTP: true })
    : null;
```

**Passkey.** Passkeys skip 2FA entirely and are the recommended choice for anything unattended.
**The credential changes on every login and must be saved back.** See
[authentication](authentication.md#passkeys).

```ts
import { MyChartClient, deserializeCredential, serializeCredential } from 'mychart-cli';
import * as fs from 'node:fs/promises';

const file = '.passkey-credentials/mychart.example.org.json';
const credential = deserializeCredential(await fs.readFile(file, 'utf8'));

const result = await MyChartClient.connectWithPasskey({ hostname: 'mychart.example.org', credential });
await fs.writeFile(file, serializeCredential(credential));   // save the advanced signCount — always
if (result.state !== 'connected') throw new Error(`passkey login: ${result.state}`);
const client = result.client;
```

A silent re-login during the session advances the counter again, in place on the same
`credential` object, so save it once more when you're done.

**Whose chart you landed on.** Every login reports `activePatient` — `isAccountHolder`, the
record's id, and the patient's name, DOB and MRN — read off the page it had already fetched, so
an unattended pull that must only ever store the account holder's own records can check before it
writes anything, without a second request. A connect puts it on the result and on the client;
`machineLogin` / `humanLogin` put it on the `logged_in` outcome.

```ts
const result = await MyChartClient.connect({ hostname, user, pass });
if (result.state !== 'connected') throw new Error(result.state);

// Same object either way: result.activePatient === result.client.activePatient.
if (result.activePatient.isAccountHolder !== true) {
  throw new Error(`refusing to store records for ${result.activePatient.name ?? 'an unnamed record'}`);
}
```

After 2FA there is no result object to carry it — `complete()` resolves to the client itself — so
read it from there:

```ts
const client = await pending.complete(code);
if (client.activePatient.isAccountHolder !== true) return bail();
```

**`null` means the portal didn't say — not "no proxy access".** A login that ends somewhere other
than `/Home`, and an instance that writes its patient selector in markup we don't recognise, both
read as all-nulls. So a caller that must not write one person's records against another refuses on
`null` exactly as it does on `false`. Which chart a fresh session starts on is not confirmed
against a live proxy-capable instance, which is why this is reported rather than promised.

The login spends no request beyond itself, so settling a `null` is the caller's call — and on the
one instance probed it has to be settled, because that instance's `/Home` names the accessible
records without saying which one is active:

```ts
let isSelf = client.activePatient.isAccountHolder;
if (isSelf === null) {
  // /ProxySwitch marks both flags. Throws ProxyDiscoveryFailedError if no surface answered —
  // which is "don't know", never "no proxy access".
  const targets = await client.discoverProxyTargets();
  isSelf = targets.length === 0 || targets.some((t) => t.selectionKnown && t.isSelected && t.isSelf);
}
if (isSelf !== true) return askAPersonToCheck();
```

`client.activePatient` is what the login read, not a live answer: `fromSerialized` never logged in
and reports all nulls, and a silent re-login mid-session does not refresh it. More:
[login modes](../../../docs/login-modes.md#which-chart-the-session-landed-on).

**Restoring a saved session.** `fromSerialized` revives a session saved with `serialize()`
without logging in. It has no credentials to renew with, so an expired session throws
`SessionExpiredError`. Check it first:

```ts
const client = await MyChartClient.fromSerialized(json);   // null if the JSON is malformed
if (!client || !(await client.isSessionValid())) { /* connect again */ }
```

### Session lifecycle

| Member | Returns | Notes |
| --- | --- | --- |
| `client.serialize()` | `Promise<string>` | The session (cookies and host) as JSON. **Treat it like a password** |
| `client.isSessionValid()` | `Promise<boolean>` | One cheap round-trip to MyChart |
| `client.sessionCookieExpiresAt()` | `string \| null` | Earliest dated-cookie expiry (ISO) — a bound only; the server session may end sooner |
| `client.close()` | `void` | Stops keepalive. Any later call throws. Idempotent |
| `client.request` | `MyChartRequest` | The underlying session, for the [raw scraper functions](#lower-level-raw-scraper-functions) |

Always `close()` a client you're finished with. MyChart sessions time out after roughly 15 minutes
of inactivity, and an open client keeps its session alive.

### Running capabilities by id

```ts
client.runCapability(id: string, args?: Record<string, unknown>, ctx?: CapabilityContext): Promise<unknown>;
MyChartClient.capabilities(): readonly Capability[];
```

`runCapability` runs any id from the [capability list](capabilities.md), using the registry's
snake_case argument names, and checks [whose chart is active](#family-records) before every
chart read. It is how the CLI, the extension and the app dispatch.

```ts
const visits  = await client.runCapability('get_past_visits');
const notes   = await client.runCapability('get_visit_notes', { csn: '123456789' });
const summary = await client.runCapability('get_lab_results', { mode: 'concise' });  // markdown string
const kid     = await client.runCapability('get_immunizations', { patient: 'Bart' });
```

- `mode` is `'json'` (the default: the standard object), `'standard'` or `'concise'` (markdown
  strings), or `'raw'` (MyChart's own response). See
  [output modes](capabilities.md#output-modes).
- `ctx` matters only to the account-security capabilities. It carries the account password and
  callbacks to persist a new TOTP secret or passkey. For `send_message`/`send_reply` attachments,
  `ctx.readFile` turns a path into bytes.
- The result is typed `unknown`. For typed results, use the matching method below.
- A capability marked not implemented (today, `request_refill`) resolves to a sentence explaining
  why, rather than throwing.

### Typed methods

Every method returns the capability's **standard object**, which is the same thing
`runCapability(id)` returns in `json` mode. Types are exported under the names shown.

> [!IMPORTANT]
> Typed methods call the scrapers directly and **don't check which family member's record is
> active**. On an account with proxy access, call `await client.assertProxyReadContext()` (or
> `assertProxyReadContext('Bart')`) first, or use `runCapability`.

**Profile and health record**

| Method | Returns | Capability |
| --- | --- | --- |
| `getProfile()` | `ProfileData \| null`: `{ name, dob, mrn, pcp }` | `get_profile` (which also adds the email) |
| `getEmail()` | `string \| null` | — |
| `getHealthSummary()` | `HealthSummaryStandard` | `get_health_summary` |
| `getVitals()` | `VitalsStandard` (flowsheets of readings) | `get_vitals` |
| `getMedications()` | `MedicationsStandard`: `{ prescriptions[], prescriptionLists[] }` | `get_medications` |
| `getAllergies()` | `AllergiesStandard` | `get_allergies` |
| `getHealthIssues()` | `HealthIssuesStandard` | `get_health_issues` |
| `getMedicalHistory()` | `MedicalHistoryStandard` (medical, surgical, family, social) | `get_medical_history` |
| `getImmunizations()` | `ImmunizationsStandard` | `get_immunizations` |
| `getPreventiveCare()` | `PreventiveCareStandard` | `get_preventive_care` |
| `getGoals()` | `GoalsStandard` | `get_goals` |

**Results**

| Method | Returns | Capability |
| --- | --- | --- |
| `listLabResults()` | `LabResultsStandard`: `{ orders[] }`, each with `results[]` and `historicalResults` for trending | `get_lab_results` |
| `getImagingResults()` | `ImagingResultsStandard`: `{ orders[] }`, each with `image_id` when it has pictures | `get_imaging_results` |
| `downloadImagingStudy(fdiContext, studyName, outputDir, opts?)` | `DirectDownloadResult` | `download_imaging_study`. See [imaging](#imaging-and-clo-image-conversion) |

**Visits and notes**

| Method | Returns | Capability |
| --- | --- | --- |
| `upcomingVisits()` | `UpcomingVisitsStandard \| null` | `get_upcoming_visits` |
| `pastVisits(options?: PastVisitsOptions)` | `PastVisitsStandard \| null`: `{ count, hasOlderVisits, visits[] }` | `get_past_visits` |
| `getVisitNotes(csn)` | `VisitNotesStandard \| null` | `get_visit_notes` |
| `getNoteContent({ csn, lrpId, hnoId, hnoDat })` | `NoteContentStandard \| null` (`reportContentText`) | `get_note_content` |
| `getVisitAVS(csn)` | `NoteContentStandard \| null` | `get_visit_avs` |

**Scheduling**

| Method | Returns | Capability |
| --- | --- | --- |
| `getSchedulingOptions()` | `SchedulingOptionsStandard`: `{ providers[] }`, each with `departments[]` and bookable `reasonsForVisit[]` | `get_scheduling_options` |
| `getAppointmentSlots({ providerId?, reasonForVisitId?, startDate?, rescheduleCsn?, maxPages? })` | `AppointmentSlotsStandard`: `{ provider, reasonForVisit, slots[] }` | `get_appointment_slots` |
| `scheduleAppointment({ providerId, slotStartUtc, reasonForVisitId?, departmentId?, comments? })` | `ScheduledAppointment`, once Upcoming Visits lists it | `schedule_appointment` (**writes**) |
| `rescheduleAppointment({ rescheduleCsn, slotStartUtc, comments?, rescheduleReason? })` | `ScheduledAppointment` with `originalStillListed` | `reschedule_appointment` (**writes**) |
| `cancelAppointment({ csn, comments?, reason? })` | `CancelledAppointment`, once Upcoming Visits no longer lists it | `cancel_appointment` (**writes**) |

**Messages**

| Method | Returns | Capability |
| --- | --- | --- |
| `listConversations(options?: ConversationsOptions)` | `ConversationsStandard`: `{ conversations[] }`, each keyed by `hthId` | `get_messages` |
| `getConversationMessages(conversationId)` | `ConversationThreadStandard \| null` | `get_message_thread` |
| `getMessageAttachment(conversationId, dcsId)` | `MessageAttachmentFile` (`{ fileName, mimeType, bytes, … }`) | `get_message_attachment` |
| `getMessageRecipients(token)` / `getMessageTopics(token)` | `MessageRecipient[]` / `MessageTopic[]` | `get_message_recipients` / `get_message_topics` |
| `sendMessage({ recipient, topic, subject, messageBody, attachments? })` | `{ success, conversationId?, error? }` | `send_message` |
| `sendReply({ conversationId, messageBody, attachments? })` | `{ success, conversationId?, error? }` | `send_reply` |
| `deleteMessage(conversationId)` | `{ success, error? }` | `delete_message` |

`getMessageRecipients` and `getMessageTopics` need a verification token from the compose page:

```ts
import { getVerificationToken, resolveRecipient, resolveTopic } from 'mychart-cli';

const token = await getVerificationToken(client.request);
const recipient = resolveRecipient(await client.getMessageRecipients(token!), 'Dr. Example'); // throws if ambiguous
const { topic } = resolveTopic(await client.getMessageTopics(token!), 'Medical Question');
await client.sendMessage({ recipient, topic, subject: 'Question', messageBody: 'Hi — …' });
```

`runCapability('send_message', { recipient_name, subject, message, topic? })` does those steps for
you. Attachments are `FilePayload`s (`{ fileName, mimeType, bytes }`). The portal's own type, size
and count limits are checked before anything is sent.

**Billing and insurance**

| Method | Returns | Capability |
| --- | --- | --- |
| `getBillingHistory()` | `BillingStandard`: `{ totalDue, notice, accounts[] }` | `get_billing` |
| `downloadBillingStatement(recordId)` | `BillingStatementPdf` (PDF bytes plus `statement` details) | `download_billing_statement` |
| `getInsurance()` | `InsuranceStandard` | `get_insurance` |
| `getInsuranceBenefits()` | `InsuranceBenefitsStandard` (deductible and out-of-pocket progress) | `get_insurance_benefits` |
| `getInsurancePayers()` | `InsurancePayersStandard` (the organization's payer catalogue) | `get_insurance_payers` |

**Care coordination**

| Method | Returns | Capability |
| --- | --- | --- |
| `getCareTeam()` | `CareTeamStandard` | `get_care_team` |
| `getReferrals()` | `ReferralsStandard` | `get_referrals` |
| `getDocuments()` / `downloadDocument(dcsID)` | `DocumentsStandard` / `DocumentFile` | `get_documents` / `download_document` |
| `getLetters()` / `getLetterDetails(hnoId, csn)` | `LettersStandard` / `LetterDetailsStandard \| null` | `get_letters` / `get_letter_details` |
| `getUpcomingOrders()` | `UpcomingOrdersStandard` | `get_upcoming_orders` |
| `getQuestionnaires()` | `QuestionnairesStandard` | `get_questionnaires` |
| `getCareJourneys()` | `CareJourneysStandard` | `get_care_journeys` |
| `getActivityFeed()` | `ActivityFeedStandard` | `get_activity_feed` |
| `getEducationMaterials()` | `EducationMaterialsStandard` | `get_education_materials` |
| `getLinkedMyChartAccounts()` | `LinkedAccountsStandard` | `get_linked_accounts` |
| `getEhiExportTemplates()` | `EhiExportStandard` | `get_ehi_export` |
| `requestEhiExport(params?)` | `EhiExportRequestResult` | `request_ehi_export` |
| `getRequestedRecords()` | `RequestedRecordsStandard` | `get_requested_records` |
| `downloadRequestedRecord(releaseId)` | `RequestedRecordFile` | `download_requested_record` |

**Emergency contacts**

| Method | Returns | Capability |
| --- | --- | --- |
| `getEmergencyContacts()` | `EmergencyContactsStandard` | `get_emergency_contacts` |
| `addEmergencyContact({ name, relationshipType, phoneNumber })` | `{ success, error? }` | `add_emergency_contact` |
| `updateEmergencyContact({ id, name?, relationshipType?, phoneNumber? })` | `{ success, error? }` | `update_emergency_contact` |
| `removeEmergencyContact(id)` | `{ success, error? }` | `remove_emergency_contact` |

**Settings**

| Method | Returns | Capability |
| --- | --- | --- |
| `getNotificationPreferences()` | `NotificationPreferencesStandard` | `get_notification_preferences` |
| `getAccountSettings()` | `AccountSettingsStandard` | `get_account_settings` |

There is no refill method. Refill requests are declared but not implemented, because the request
has never been confirmed to reach a real pharmacy. See the [changelog](../CHANGELOG.md).

### Family records

Some accounts can open a family member's chart. MyChart keeps **which record is active on the
server**, and every read returns that record.

| Method | Returns |
| --- | --- |
| `listProxyTargets()` | `{ count, patients[], active_patient, profile_name, message }`. `count: 0` means no proxy access |
| `switchToPatient(name)` | `{ switched_to, is_self, verified_profile_name, verified_dob, message }`. Pass `'me'` to go back |
| `assertProxyReadContext(patient?)` | Resolves if the active record is `patient` (default: the account holder). Throws with the fix if not |
| `discoverProxyTargets()` | `ProxyTarget[]`, the lower-level list: `{ id, displayName, isSelf, isSelected, selectionKnown, … }`. `[]` means no other record is reachable; a discovery that could not tell throws `ProxyDiscoveryFailedError` (`MYCHART_PROXY_DISCOVERY_FAILED`) |
| `checkProxyContext(patient?)` | `{ targets, wanted, current, active, determinedBy }` — which record the portal is on, reported rather than thrown. `determinedBy: 'unknown'` means `active` is not evidence |
| `isOnAccountHolder()` | `boolean \| null` — whether the session is on the account holder's own chart (true also when the account reaches no other record). `null`: the portal can't tell, so treat it like `false` |
| `ensureAccountOwnerIsSelected()` | `void` — makes the account holder's own record the active one: returns when it is, switches back when another record is, throws `MYCHART_ACCOUNT_OWNER_NOT_SELECTED` when it can't make sure |
| `switchProxyTarget({ id } \| { displayName })` | Lower-level switch, verified against the profile page |
| `verifyActiveProxyTarget()` | What the profile page says is active |

```ts
await client.switchToPatient('Bart');
await client.assertProxyReadContext('Bart');
const shots = await client.getImmunizations();
await client.switchToPatient('me');
```

Things worth knowing:

- A `ProxyTarget.id` is a long opaque string that is only meaningful on one portal. Never build or
  parse one. Match on names, or use `isSelf` for the account holder.
- `isSelected` is only meaningful when `selectionKnown` is `true`. Some portals list the records
  without saying which one is active.
- The switch persists in the session, and it survives `serialize()`. Switch back when you're done.

### Account security

These change how the MyChart account signs in. The library **stores nothing**. Persisting what
they return (the passkey, the TOTP secret) is up to you.

| Method | Returns |
| --- | --- |
| `setupPasskey(name?)` | `PasskeyCredential`, or throws with a [code](../../../docs/error-codes.md#credential-setup). Save it with `serializeCredential`. `name` is what the patient sees in MyChart's security settings — up to `PASSKEY_NAME_MAX_LENGTH` (50) characters; omitted, MyChart names it itself ("Passkey 2") and the patient cannot tell it from their own |
| `listPasskeys()` | `unknown[] \| null`, the passkeys MyChart reports |
| `deletePasskey(rawId)` | `boolean` |
| `renamePasskey(rawId, newName)` | `boolean`. Renames one already registered — registration itself accepts no name, so this is how a name is set. `true` only means the request was accepted: MyChart reports success for a `rawId` the account does not have, and truncates past 50 characters |
| `passkeyRawId(passkey)` | `string \| undefined`, the id `deletePasskey` wants from one `listPasskeys` entry, whichever casing the instance used |
| `setupTotp(password)` | `{ secret: string \| null, error?, code? }`. A null secret always carries a [code](../../../docs/error-codes.md#credential-setup) — branch on that, never on `error`. A dead session throws `MYCHART_SESSION_EXPIRED` instead of returning, so catch as well |
| `disableTotp(password, totpSecret)` | `boolean` |
| `MyChartClient.totpCode(secret)` | `Promise<string>`, the current 6-digit code |

### Public lookups (no account)

These are `static`, because no session is involved.

```ts
const { source, matches } = await MyChartClient.searchMyCharts('uchealth', { limit: 5 });
// matches[]: { hostname, name, loginUrl, logoUrl, aliases, unavailable? }

const provider = await MyChartClient.lookupNpi('1234567893');          // null if nobody holds that NPI
const found = await MyChartClient.searchNpiRegistry({ lastName: 'Smith', state: 'MA', specialty: 'Cardiology' });

await MyChartClient.runPublicCapability('lookup_npi', { npi: '1234567893' });  // by id
```

- `searchMyCharts` makes no request. It searches the list bundled in the package
  (`source: 'bundled'`), or the result of `refreshMyChartDirectory()` once you've run one
  (`source: 'refreshed'`, with `refreshedAt`). An entry with `unavailable` can't be connected right now, so
  show that message instead.
- The NPI Registry reports a refused query as **data, not an exception**:
  `{ Errors: [{ description }] }`. Narrow with `isNpiRegistryErrors(result)`.
- `runPublicCapability` throws if you pass it a chart capability's id.

## Errors

| Error | Thrown when |
| --- | --- |
| `SessionExpiredError` | The session expired and couldn't be renewed: `autoRenew: false`, a client from `fromSerialized`, or the renewal sign-in failed |
| `MyChartResponseError` | MyChart answered with something the scraper can't use. Has `method`, `path`, `status` |
| `PreloginEndpointError` | A public health-system endpoint failed. Has `path`, `status` |
| `MissingVerificationTokenError` | A page didn't carry its CSRF token, usually an expired session or a feature the portal doesn't offer |
| Plain `Error` | An active-patient mismatch (the message includes the switch to run), an unknown capability id, missing arguments, or `MyChartClient has been closed` |

All of these error classes are exported.

**Show `detailedMessage(err)`, not `err.message`.** An error whose explanation names chart data — a
family member, a document, a provider, what MyChart's page said — is a `DetailedError`
(`MyChartResponseError` is one). Its `message` leaves that data out, so it is safe to log or send
to error reporting; `detailedMessage` is the full explanation for the user. `detailedMessage(err)`
returns it for a `DetailedError` and `err.message` for anything else.

## Logging

The scrapers log progress (HTTP statuses, login steps, diagnostics) through one logger, which
writes to `console` by default. Some lines name the account or the patient, so a server that keeps
its logs should route or drop them:

```ts
import { setLogSink, silenceLogger, resetLogSink } from 'mychart-cli';

silenceLogger();                                              // drop every line
setLogSink((level, args) => { if (level === 'error') myLogger.error(...args); }); // or route them
resetLogSink();                                               // back to console
```

The sink is process-wide, like the logger.

## Keepalive

Every session that answers a request is enrolled in a shared keepalive, which pings MyChart's two
keepalive pages every 30 seconds, as MyChart's own page does. That suits a person who will use the
session again in a minute. A server that signs in, reads and leaves doesn't need it: its requests
keep the session alive while it reads, and once it's done, an enrolled session keeps pinging the
hospital from the server's addresses until the hospital ends it. Turn it off for the process:

```ts
import { setKeepAlive } from 'mychart-cli';

setKeepAlive(false); // no session is enrolled or pinged; any enrolled ones are dropped
setKeepAlive(true);  // back to the default
```

Like the log sink, it's process-wide. It covers every session, whether it came from a
`MyChartClient`, `machineLogin`, `humanLogin` or a renewal. `keepalive: false` on a client opts
out that one client.

## Telemetry

The library sends the usage events described in the
[README](../README.md#telemetry). Turn them off for the process:

```ts
import { setTelemetry } from 'mychart-cli';

setTelemetry('disabled'); // no events from this process
setTelemetry('enabled');  // back to the default
```

It writes nothing to `~/.openrecord.json`, so it doesn't opt out the CLI or the Claude Desktop
extension on the same computer. `'enabled'` doesn't override `MYCHART_CLI_TELEMETRY_DISABLED` or a
saved opt-out.

## Imaging and CLO image conversion

MyChart hands imaging off to whichever DICOM viewer the organization bought. **Only eUnity is
supported** — it serves **CLO** files, a compressed pixel format. Downloading a study and
turning it into pictures takes three steps:

```ts
import { decodeImageId, convertCloToBitmap16, convertBitmap16ToPng } from 'mychart-cli';

const { orders } = await client.getImagingResults();
const study = orders.find((o) => o.image_id);
if (study) {
  const result = await client.downloadImagingStudy(
    decodeImageId(study.image_id!),     // image_id → the eUnity context
    study.orderName ?? 'study',
    './imaging',                        // used only if files are written
    { skipFileWrite: true },            // keep pixel data in memory
  );
  for (const [i, image] of result.images.entries()) {
    if (!image.pixelData) continue;
    const bitmap = convertCloToBitmap16(image.pixelData, image.wrapperData);  // windowing applied
    await convertBitmap16ToPng(bitmap, {}, `./imaging/${i}.png`);
  }
  console.log(result.errors);           // per-image failures; the rest still downloaded
}
```

`runCapability('download_imaging_study', { image_id })` returns a `StudyImagePayload` with the raw
`pixelData`/`wrapperData` per image, ready for the same conversion.

### When the organization runs a different viewer

`DirectDownloadResult` (and `StudyImagePayload`) carry `unsupportedViewer` when the imaging
handoff completed on a viewer that is not eUnity — NilRead, say. It is **terminal**: the
organization's choice of vendor will not change on a retry, so branch on it rather than
retrying, and send the user to MyChart's own image viewer instead. A transient failure leaves
the field unset and reports in `errors`.

```ts
if (result.unsupportedViewer) {
  // .vendor is 'nilread' | 'unknown', .viewerOrigin is the image host, .message is user-safe
  console.log(result.unsupportedViewer.message);
} else if (result.images.length === 0) {
  // worth another attempt
}
```

`unsupportedViewer.viewerOrigin` is deliberately the origin only: a viewer URL is a single-use
credential and can carry an accession number and an MRN. `detectImagingViewerVendor(url, body?)`
and `describeImagingViewerVendor(vendor)` are exported for clients that want to name a vendor
themselves. The full picture, including why NilRead is out of scope, is in
[`scrapers/myChart/eunity/README.md`](../../../scrapers/myChart/eunity/README.md#other-viewers).

Decoding:

| Function | Result |
| --- | --- |
| `convertCloToBitmap16(pixel, wrapper?)` | `Bitmap16`, 16-bit, with the study's VOI window applied |
| `convertCloToBitmap(pixel, wrapper?)` | `Bitmap`, 8-bit grayscale |
| `parseWrapper`, `applyVoiLut`, `to8bit`, `to16bit` | The pieces, for your own windowing |

Encoding (from `sharp`, except the pure-JS ones):

| Function | Output |
| --- | --- |
| `convertBitmap16ToPng(b, opts?, path?)` | PNG, 16-bit grayscale supported |
| `convertBitmap16ToJpg(b, opts?, path?)` / `convertBitmapToJpg(b, path?)` | JPEG |
| `convertBitmap16ToWebp(b, path?)` / `convertBitmapToWebp(b, path?)` | Lossless WebP |
| `convertBitmap16ToTiff(b, opts?, path?)` | TIFF |
| `convertBitmap16ToAvif(b, opts?, path?)` | AVIF (8-bit with the prebuilt `sharp`) |
| `convertCloToJpgPureJs(pixel, wrapper?)` / `convertBitmapToJpgPureJs(b)` | JPEG with no native dependency, as a `PureJsJpeg` |

The `sharp`-based encoders return a `Buffer` and also write to `path` when you give one.

`sharp` is an optional dependency, loaded on the first of these calls rather than when you import
the package: importing `mychart-cli` costs nothing if you never convert an image, and a `sharp`
that can't load on your platform fails on the imaging call, with what to install, rather than at
import. Decoding and the pure-JS encoders need no native module.

## Lower level: raw scraper functions

Every scraper is also exported as a plain function whose first argument is a `MyChartRequest`.
Use them when the class doesn't fit your control flow, for example when you manage sessions
yourself.

```ts
import { myChartUserPassLogin, complete2faFlow, getMedications, listLabResults } from 'mychart-cli';

let login = await myChartUserPassLogin({ hostname, user, pass });
if (login.state === 'need_2fa') {
  const done = await complete2faFlow({ mychartRequest: login.mychartRequest, code });
  if (done.state !== 'logged_in') throw new Error(done.state);   // 'invalid_2fa' | 'error'
}
if (login.state !== 'logged_in' && login.state !== 'need_2fa') throw new Error(login.error);

const req = login.mychartRequest;
const meds = await getMedications(req);
```

| Area | Functions |
| --- | --- |
| Sign-in | `myChartUserPassLogin`, `myChartPasskeyLogin`, `complete2faFlow`, `areCookiesValid`, `parse2faDeliveryMethods` |
| Sessions | `MyChartRequest` (`serialize()`, `MyChartRequest.unserialize(json)`), `makeAuthenticatedRequest`, `machineLogin`, `humanLogin`, `wireSilentReauthentication`, `renewMyChartSession` |
| Passkeys | `setupPasskey`, `listPasskeys`, `deletePasskey`, `renamePasskey`, `passkeyRawId`, `PASSKEY_NAME_MAX_LENGTH`, `serializeCredential`, `deserializeCredential` |
| TOTP | `setupTotp`, `disableTotp`, `generateTotpCode(secret, timestamp?)`, `parseTotpUri(uri)` |
| Profile and proxy | `getMyChartProfile`, `getProfile`, `getEmail`, `discoverProxyTargets`, `ProxyDiscoveryFailedError`, `switchProxyTarget`, `verifyActiveProxyTarget`, `checkProxyContext`, `isOnAccountHolder`, `ensureAccountOwnerIsSelected`, `compareProfileNames` |
| Chart reads | `getHealthSummary`, `getVitals`, `getMedications`, `getAllergies`, `getHealthIssues`, `getMedicalHistory`, `getImmunizations`, `listLabResults`, `getImagingResults`, `upcomingVisits`, `pastVisits`, `getVisitNotes`, `getNoteContent`, `getVisitAVS`, `getBillingHistory`, `getCareTeam`, `getReferrals`, `getInsurance`, `getInsuranceBenefits`, `getInsurancePayers`, `getDocuments`, `getGoals`, `getCareJourneys`, `getUpcomingOrders`, `getPreventiveCare`, `getEducationMaterials`, `getQuestionnaires`, `getActivityFeed`, `getLetters`, `getLetterDetails`, `getEmergencyContacts`, `getNotificationPreferences`, `getAccountSettings`, `getLinkedMyChartAccounts`, `getEhiExportTemplates`, `getSchedulingOptions`, `getAppointmentSlots(request, { providerId, reasonForVisitId?, startDate?, rescheduleCsn?, maxPages?, mode? })` |
| Messages | `listConversations`, `getConversationMessages`, `downloadMessageAttachment`, `getVerificationToken`, `getMessageRecipients`, `getMessageTopics`, `listMessageRecipients`, `listMessageTopics`, `sendNewMessage`, `sendReply`, `deleteMessage` |
| Files | `downloadDocument`, `downloadBillingStatement`, `downloadImagingStudyDirect` |
| Writes | `addEmergencyContact`, `updateEmergencyContact`, `removeEmergencyContact`, `scheduleAppointment(request, { providerId, slotStartUtc, comments, … })` (with `rescheduleCsn`, a reschedule), `cancelAppointment(request, { csn, comments? })` |

Two rules carry over from the client:

- **Save the passkey after `myChartPasskeyLogin`.** It advances `credential.signCount` in place
  and doesn't persist it. A stale counter makes the next login fail. See
  [authentication](authentication.md#signcount-must-be-saved-after-every-login).
- **Raw scrapers don't check the active patient.** Call `assertProxyReadContext` yourself on a
  proxy account, or use `executeCapability`.

## Raw responses and processors

Every read comes as three functions:

| Function | What it does |
| --- | --- |
| `fetchMedicationsRaw(request)` | Talks to MyChart and returns the `RawResponse` envelope: every request it made, untouched |
| `processMedications(raw, mode?)` | Turns an envelope into `mode`. Pure: no session, no network |
| `getMedications(request, { mode? })` | `fetchMedicationsRaw`, then `processMedications` |

`mode` is `'json'` (the default, the standard object), `'standard'` (it as markdown) or
`'concise'` (the model-facing subset as markdown). `'raw'` is deprecated: it returns the envelope,
as `fetch…Raw` does, and logs a warning. A getter that already takes an options object
(`pastVisits`, `listConversations`, `getImagingResults`, `lookupNpi`, `searchNpiRegistry`) takes
`mode` in it; any other takes `{ mode }` as its last argument.

To store what MyChart sent and parse it later, fetch and process separately:

```ts
import { fetchMedicationsRaw, processMedications } from 'mychart-cli';

const raw = await fetchMedicationsRaw(client.request);   // store this
const meds = processMedications(raw);                    // later, anywhere: = getMedications()
const summary = processMedications(raw, 'concise');      // markdown
```

The getter names and their `process…` functions:

| Getter | Processor |
| --- | --- |
| `getBillingHistory` | `processBilling` |
| `getLinkedMyChartAccounts` | `processLinkedAccounts` |
| `getEhiExportTemplates` | `processEhiExport` |
| `getConversationMessages` | `processConversationThread` |
| `getNoteContent`, `getVisitAVS` | `processNoteContent` |
| `listLabResults`, `listConversations`, `listMessageRecipients`, `listMessageTopics`, `upcomingVisits`, `pastVisits` | `processLabResults`, `processConversations`, `processMessageRecipients`, `processMessageTopics`, `processUpcomingVisits`, `processPastVisits` |
| `lookupNpi`, `searchNpiRegistry` | `processNpiLookup`, `processNpiSearch` |
| every other `getX` | `processX` |

`listConversations` with `since` also drops conversations older than it, in every processed mode.
The `…Processor` objects (`medicationsProcessor` and the rest) stay exported.

`RawResponse` and `RawRequestRecord` are exported, so an envelope you store or post-process has a
name:

```ts
import type { RawResponse, RawRequestRecord } from 'mychart-cli';
```

```ts
interface RawRequestRecord {
  path: string;                  // as sent, minus the noCache cache-buster
  method: 'GET' | 'POST';
  requestBody?: unknown;         // the body we posted, when it matters for reading the response
  status: number;
  contentType: string;
  body: unknown;                 // parsed JSON when the response was JSON, otherwise the text
  purpose?: 'token';             // the page fetched only for its antiforgery token
  failure?: string;              // why the answer was not the data, when it was not
}
interface RawResponse {
  version?: string;              // the mychart-cli release that captured it
  mychartBuild?: string;         // the MyChart web build that answered (a hash; names no release)
  requests: RawRequestRecord[];
}
```

`version` and `mychartBuild` are there for an envelope you process later: a processor reads an
envelope from any release, and these say which requests it should hold. Both are absent on
envelopes from 2.4.0 and earlier.

**The record holds the request and the response payload, and nothing else: no transport
credentials, and no request or response headers.** `Cookie`, `set-cookie` and the antiforgery
token are not in it. That is a contract, not today's implementation: an envelope you write to
storage will not start carrying a credential on a version bump. Any field added here is payload
of the same kind and gets a line in the [changelog](../CHANGELOG.md), so you can read one line
rather than re-review the type. If headers are ever wanted for debugging they will go behind an
explicit opt-in on the call, leaving the default safe.

The standard object uses **MyChart's own field
names and casing**. Derived fields get new names (`bodyText`, `instantISO`, `organizationName`),
and HTML only appears in `raw`. No field is dropped for being empty. The reasoning and each
capability's field contract are in
[`docs/processor-layer-proposal.md`](../../../docs/processor-layer-proposal.md).

## The capability registry

The registry is exported so you can build a tool layer that covers exactly what OpenRecord
supports. For example, you can expose every capability to your own AI agent:

```ts
import { AGENT_CAPABILITIES, executeCapability, describeCapability } from 'mychart-cli';

const tools = AGENT_CAPABILITIES.map((c) => ({
  name: c.id,
  description: c.description,
  parameters: c.params,        // { name, type, description, required?, min?, max? }[]
  readOnly: c.kind === 'read' || c.kind === 'public',
}));

// When the model calls a tool:
const output = await executeCapability(client.request, call.name, { ...call.args, mode: 'concise' });
```

| Export | What it is |
| --- | --- |
| `CAPABILITIES`, `CAPABILITY_IDS` | Every capability, in registry order |
| `AGENT_CAPABILITIES` | Everything except account-settings ones, i.e. what's safe to offer a model |
| `PUBLIC_CAPABILITIES`, `PUBLIC_CAPABILITY_IDS` | The account-free lookups. Reads only |
| `WRITE_CAPABILITY_IDS` | Capabilities that change the record. Confirm these with a human |
| `getCapability(idOrAlias)`, `capabilitiesByGroup(list?)`, `describeCapability(c)` | Lookups and help text |
| `executeCapability(request \| null, id, args, ctx?)` | The single dispatch path, including the active-patient check. `null` request is for public ones |
| `acceptsPatientParam(c)`, `isPublicCapability(c)`, `PATIENT_PARAM` | Which extra parameters apply |
| `encodeImageId`, `decodeImageId` | `image_id` ⇄ eUnity context |
| `resolveRecipient`, `resolveTopic`, `resolveUnique` | Name matching that refuses to guess |

A `Capability` is `{ id, aliases?, title, description, kind, group, params, lessFrequentlyUsed?,
notImplemented?, rendersMedia?, returnsFile? }`, where `kind` is `'read' | 'write' | 'account' |
'public'`.

## Public health-system information

These describe what a portal shows anyone, with no login: support lines, the bookable provider
directory, open appointment slots and billing entities.

```ts
import { fetchHospitalNetworkProfile, fetchProviderDirectory, MyChartRequest } from 'mychart-cli';

const profile = await fetchHospitalNetworkProfile('mychart.example.org', { includeBilling: false });

// The finer-grained functions take a MyChartRequest that has never signed in:
const directory = await fetchProviderDirectory(new MyChartRequest('mychart.example.org'));
```

| Function | Returns |
| --- | --- |
| `fetchHospitalNetworkProfile(hostname, opts?)` | Everything below in one `HospitalNetworkProfile`: support lines, providers, billing entities, portal features. `opts`: `includeProviders`, `includeBilling`, `specialties`, `maxSpecialties` |
| `fetchProviderDirectory(request, opts?)` | Providers with clinics, addresses and phone numbers |
| `fetchBillingEntities(request)` | Billing organizations and their customer-service lines |
| `fetchOpenSlots(request, opts?)`, `fetchProviderAvailability`, `windowDates` | Open-scheduling availability, where the portal offers it |
| `fetchSchedulingQuestionnaire`, `submitSchedulingAnswers` | The open-scheduling questionnaire |

Behaviour and the portal quirks behind each one are documented in
[`scrapers/myChart/prelogin/README.md`](../../../scrapers/myChart/prelogin/README.md).

## Directories: MyChart instances and the NPI Registry

Beyond the static helpers on `MyChartClient`:

| Function | Purpose |
| --- | --- |
| `searchMyChartDirectory(query, opts?)` | What `MyChartClient.searchMyCharts` calls. Searches the last refresh's list (or the checked-in one), with no request |
| `getMyChartSite(hostname)` | The directory entry for one host, or `null` when it isn't listed. Exact: no ranking, no limit, no request. Takes a bare host or a login URL. Also `MyChartClient.getMyChartSite` |
| `refreshMyChartDirectory()` | Rerun the refresh behind the checked-in list (Epic's directory, every login URL checked; minutes of requests) and search its result from now on. Returns it to save |
| `useRefreshedMyCharts(list)` | Search a list an earlier refresh saved. `clearDirectoryCache()` goes back to the checked-in one. `DIRECTORY_REFRESH_INTERVAL_MS` is how often the extension and app rerun it |
| `listMyCharts()` | The checked-in list: Epic's directory as checked at release. No request |
| `fetchMyChartDirectory()`, `rankDirectoryMatches` | Epic's raw directory, one request; the ranking |
| `SANDBOX_INSTANCE` | The fake-mychart sandbox entry, for testing a setup flow |
| `lookupNpi`, `searchNpiRegistry`, `isValidNpi`, `buildNpiSearchUrl` | CMS NPI Registry |
| `fetchNpiLookupRaw`, `fetchNpiSearchRaw`, `npiLookupProcessor`, `npiSearchProcessor` | The raw/processor split for NPI |
