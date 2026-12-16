# `auth` — finding the portal, and getting into it

Everything before the first chart read: working out where a MyChart deployment actually
lives, logging in with a password or a passkey, clearing 2FA, accepting terms, and
enrolling the credentials that make the next login silent.

| | |
| --- | --- |
| **Capabilities** | `register_passkey` · `list_passkeys` · `delete_passkey` · `setup_totp` · `disable_totp` (account-security writes) |
| **Source** | [`login.ts`](login.ts) · [`loginModes.ts`](loginModes.ts) · [`activePatient.ts`](activePatient.ts) · [`softwareAuthenticator.ts`](softwareAuthenticator.ts) · [`setupPasskey.ts`](setupPasskey.ts) · [`setupTotp.ts`](setupTotp.ts) · [`totp.ts`](totp.ts) · [`passkeyLoginRetry.ts`](passkeyLoginRetry.ts) · [`termsAndConditions.ts`](termsAndConditions.ts) · [`blockedInstances.ts`](blockedInstances.ts) · [`customPortals.ts`](customPortals.ts) · [`stanford.ts`](stanford.ts) |

Everything here runs through the **raw** `MyChartRequest.makeRequest`, not
`makeAuthenticatedRequest` — this is the pre-login world, and it is what makes the session
wrapper safe (see [`../core/`](../core/)).

## Endpoints

### Mount discovery

| Request | Purpose |
| --- | --- |
| `GET /` | the redirect chain that names the deployment prefix |
| `GET /Authentication/Login` | proof that a candidate mount really serves MyChart |

### Password login

| Request | Body | Purpose |
| --- | --- | --- |
| `GET /Authentication/Login` | — | the form, its antiforgery token, and the login controller script |
| `GET <loginpagecontroller.min.js>` | — | says whether the username field is `LoginIdentifier` or `Username` |
| `POST /Authentication/Login/DoLogin` | `<usernameField>=…&Password=…` + hidden fields | log in |

### Two-factor

| Request | Body | Purpose |
| --- | --- | --- |
| `GET /Authentication/SecondaryValidation/GetSMSConsentStrings?noCache=…` | — | consent strings, fetched the way the page does |
| `POST /Authentication/SecondaryValidation/SendCode?noCache=…` | `deliveryMethodEmail=true&resendCode=false&workflow=1` (and variants) | send the code — **skipped entirely for TOTP** |
| `GET /Authentication/SecondaryValidation` | — | the challenge page and its token |
| `POST /Authentication/SecondaryValidation/Validate?noCache=…` | `TwoFactorCode=…&RememberMe=checked&IsPostLogin2FA=false&…&isTOTP=…` | submit the code |
| `GET /inside.asp` | — | the post-2FA landing check |

### Passkey login

| Request | Body | Purpose |
| --- | --- | --- |
| `POST /Authentication/Login/GetPasskeyGetParams?force=true&noCache=…` | — | the WebAuthn challenge |
| `POST /Authentication/Login/DoLogin` | `Type: "PasskeyLogin"` + the assertion | log in with the passkey |

### Stanford Health Care login

Portal calls go to `https://myhealth.stanfordhealthcare.org/Private/Ajax/V1/MyHealthLogin`
(below as `…/MyHealthLogin`); MyChart calls are under `mychart.stanfordhealthcare.org/myhealth_sso`.

| Request | Body | Purpose |
| --- | --- | --- |
| `POST …/MyHealthLogin` | JSON `{username, password, deviceId}` | log in to the portal |
| `POST …/MyHealthLogin/generateTwoFactorLoginCode` | JSON `{userName, sendType: "EMAIL" \| "SMS"}` | send the code — **skipped with `skipSendCode`** |
| `POST …/MyHealthLogin/verifyTwoFactorLoginCode` | JSON `{userName, loginCode, deviceId}` | submit the code |
| `GET /inside.asp?webservice=true&lang=en-US` | — | SSO hop from the portal session into MyChart |
| `GET /Home` | — | proof the hop worked |

### Enrollment (requires an authenticated session)

| Request | Purpose |
| --- | --- |
| `POST /api/passkey-management/GenerateCreateRequest` | WebAuthn creation options |
| `POST /api/passkey-management/CreatePasskey` | submit the new credential |
| `POST /api/passkey-management/LoadPasskeyInfo` | list registered passkeys: `passkeys` (or `Passkeys`) at the top, or under the `data`/`Data` envelope (`{ success, data: { passkeys, lastAuthentication } }`, seen on 1 live instance). `listPasskeys` reads all of them; `passkeyRawId` reads one entry's id, which is `rawId` on every instance observed so far and `RawId` if one Pascal-cases the entry too |
| `POST /api/passkey-management/DeletePasskey` | remove one, by the id `passkeyRawId` returns |
| `POST /api/passkey-management/RenamePasskey` | `{rawId, newName}` — the only way to name a credential; see [Naming a passkey](#naming-a-passkey) |
| `POST /api/secondary-validation/GetTwoFactorInfo` | current 2FA settings |
| `POST /api/secondary-validation/VerifyPasswordAndUpdateContact` | re-verify the password before changing 2FA |
| `POST /api/secondary-validation/TotpQrCode` | the QR payload, carrying the TOTP secret |
| `POST /api/secondary-validation/VerifyCode` | prove the authenticator works |
| `POST /api/secondary-validation/UpdateTwoFactorTotpOptInStatus` | finalize opt-in |

The enrollment endpoints take their antiforgery token from `/Home/CSRFToken` rather than
from an activity page, because they have no activity page — see [`../core/`](../core/) for
how inconsistent that endpoint is across instances.

## Mount discovery

**The hostname a user gives is often not where the portal lives.** Most deployments sit
under a path prefix (`/MyChart/`, `/UCSFMyChart/`, `/prd/`); some are at the domain root;
and many hostnames are vanity aliases for a deployment on a different host entirely
(`patients.mycslink.org` → `mycslink.cedars-sinai.org/mycslink`, `login.wellspan.org` →
`my.wellspan.org/mywellspan`).

The rule is: **the prefix is whatever precedes MyChart's own login route.**

| Redirect target | Prefix |
| --- | --- |
| `/MyChart/` | `MyChart` |
| `/UCSFMyChart/` | `UCSFMyChart` |
| `/prd/Authentication/Login` | `prd` |
| `/Authentication/Login` | `null` — root-mounted |

`null` means *no prefix at all*, not even the separating slash.

### A prefix in the hostname skips discovery

A caller can name the deployment in the hostname it passes (`mychart.example.org/MyChart/`),
and `parseFirstPathPartFromInput` takes it without discovery when either:

- the prefix says MyChart (`/MyChart/`, `/UCSFMyChart/`), listed or not; or
- the bundled directory lists that prefix on that host. It is returned in the directory's casing.

Any other path (a marketing page, a typo) falls back to discovery.

The directory case matters because many hosts serve several MyCharts, each under its own
prefix: 746 of the directory's 1,448 entries share a host, 245 on `mychart.ochin.org` alone,
and 543 entries sit under a prefix without "mychart" (`mychart.osu.edu/memorialhealth/`,
`myucsdchart.ucsd.edu/ucsd/`). Before, such a prefix was dropped, and discovery landed on
whichever MyChart the host's root points to: another health system's. Checked on real
instances by fetching `<host>/<prefix>/Authentication/Login` for 32 of those entries: 30 served
a MyChart login page at that prefix. One timed out, and one is listed at a path that isn't a
MyChart (`/dashboard`), which now fails at sign-in rather than going to discovery
(openrecord#732).

### The shapes discovery has to handle

Measured across **every one of the ~750 unique hostnames** in the instance directory, each
candidate mount checked by fetching `<mount>/Authentication/Login` and confirming a real
login page came back ([#215](https://github.com/Fan-Pier-Labs/openrecord/pull/215)). Reading
one hop of the root redirect places about 48 of them wrong, because these are all real:

1. **The bounce is four hops, and only the last one names the mount** (23 hosts):
   `/` → `/MyChart/` → `DefaultAsp` (relative, no leading slash) → `/MyChart/Authentication/Login?`.
   A root-mounted instance's first hop is the bare `DefaultAsp` — a plausible-looking prefix
   that 404s everything after login.
2. **The portal has moved to another host** (~20 hosts): `patients.mycslink.org` →
   `mycslink.cedars-sinai.org/mycslink`, `login.wellspan.org` → `my.wellspan.org/mywellspan`.
   A bare-domain → `www` redirect is this shape too.
3. **The host serves a landing or affiliate-chooser page** that names the mount only in its
   own HTML links, with no redirect to follow.
4. **The redirect is scripted**, not a header:
   `<script>window.location="…/MyDovetale/"</script>`.
5. **The host serves several tenants and its root names none of them** (5 hosts, September
   2026 sweep): `mychart.adventhealth.com/gracemedical` and `/shepherdshope`,
   `mychart.connectomc.org/posm` and `/SVH`, `www.ohnmychart.org/tgmc`, `cob.ccmychart.org/COB`,
   `mychart.nomshealthcare.com/MyChart-Prod`. The root 404s, links nothing, and none of the
   common mount names exist. Epic's own directory is the only thing that knows the mounts,
   so the last-resort probe tries the prefixes the bundled seed publishes for that host after
   the common names. 48 directory hosts serve 452 organizations this way; most redirect
   their root to one tenant and were never a problem — these five do not. The widest host
   (`mychart.ochin.org`, about 240 tenants) redirects its root today, so the step is never
   reached there; the day that root fails, the probe issues one GET per prefix before giving
   up — considered, and left uncapped, because every one of them is a real mount.

So discovery walks the chain to the end the way a browser does — Location headers, meta
refreshes and scripted redirects, on or off the original host. **Nothing is trusted on
sight**: a prefix proven by the chain landing on it is accepted, but a scraped link or a
redirected-to host must serve a real login page first. Only the *host* is ever adopted from
the chain, never the scheme, so a session that starts on HTTPS stays there.

**682 of 750 hosts** resolve to a working login page. Six do not, and cannot: they answer
their root with a bot-block or with a stub that names no mount, so there is nothing in the
response to read. (The September 2026 sweep of 768 hosts put 47 more in a bucket worth
knowing about: 4 dead hostnames still in the directory, 10 unreachable from the US, and
**5 real instances whose server sends only its leaf certificate** — no intermediate — which a
browser repairs by fetching the chain and Bun/Node do not, so the scraper cannot connect
to them at all. That is a transport decision, not a discovery failure.) Separately, ~20 hosts sit behind a custom or SSO front end (Okta, IBM
ISAM, VA, Kaiser) that the scraper cannot log into at all, by design — those are not
discovery failures.

The same sweep is why [`../core/`](../core/) caps redirects at 20 and follows 303/307/308:
one host answers `/CRH/` with a 301 to `/CRH/`.

**A root-mounted instance's redirect looks like a prefix and is not.** Cleveland Clinic
answers its root with `Location: ./Authentication/Login?`, whose first path segment is
`Authentication` — read as a prefix, that doubles into
`/Authentication/Authentication/Login/DoLogin`. This is why the rule is "whatever precedes
the login route" rather than "the first path segment", and why fake-mychart models **both**
deployment shapes with CI running one of each: a fake that only serves prefixed instances
cannot catch it.

[`blockedInstances.ts`](blockedInstances.ts) is a small denylist of hosts that are known
not to work, so a user cannot add one. It currently holds `central.mychart.org` (and its
subdomains) — MyChart Central, whose `/Home` print header carries only `Name | DOB`, with
no MRN or PCP (see [`../chart/profile/`](../chart/profile/)).

## Login

- **The username field has two names.** Instances call it either `LoginIdentifier` (newer)
  or `Username`, and which one is read out of the page's own
  `loginpagecontroller.min.js`. `LoginIdentifier` is the default when the script cannot be
  found.
- **`SendCode` parameter names differ per instance**, so a channel is asked for by trying
  its shapes until one is accepted: `deliveryMethodEmail=true…` for email,
  `deliveryMethodSMS=true…` then the legacy `deliveryMethodEmail=false…` for SMS. An
  instance that doesn't take a shape answers `Success: false` rather than erroring.
  **No shape is ever posted twice**, and the newer SMS shape goes first on purpose: a
  legacy-only instance pays one refused POST, which beats an instance that takes both
  being sent the legacy shape and texting the person twice.
  Which channel is asked for comes from the page — see
  [Two-factor delivery detection](#two-factor-delivery-detection).
- **`Validate` accepts an email code, an SMS code and a TOTP code identically.** The
  6-digit format is the same whatever the delivery method.
- **"Trust this device"** is sent as `RememberMe=checked`, and stores a cookie that skips
  2FA for 30–90 days depending on the instance.
- **Some instances gate everything behind Terms & Conditions** after login: every request
  redirects to `/Authentication/TermsConditions` until it is accepted.
  [`termsAndConditions.ts`](termsAndConditions.ts) detects the page during login
  (`landedOnTermsAndConditions`, matched on the URL, or on the body outside `/home` — a Home
  page's own asset URLs contain `termsconditions`) and posts the form back with every hidden
  field intact.

## Two-factor delivery detection

Two separate reads, and both have an instance that defeats them.

**Is this the 2FA page?** `secondaryValidationSignal` answers from either of two signals,
because an instance may carry only one: the page naming its own controller
(`secondaryvalidationcontroller.min.js` in a script URL, `SecondaryValidationController` in
the script — hence the case-insensitive match), or the landing URL saying
`/Authentication/SecondaryValidation`. It returns *which* one fired, and the login log
prints it, so a report from an instance we have no capture of says something useful.

**Which channel does it offer?** `parse2faDeliveryMethods` reads the buttons
("Email to me", "Text to my phone") and the masked contact beside them, then falls back to
scanning the whole document for a masked address or number — the one place a React-rendered
page's model JSON can be found. Whatever channel the page prints a contact for is a channel
it offers.

The document scan uses `MASKED_PHONE_IN_DOCUMENT_RE`, not the pattern the DOM pass uses:
inline minified script is in scope there, and `**` in JavaScript is the exponent operator, so
`2**1024` otherwise reads as a phone masked to its last four digits.

**When neither read lands**, the flow tries every `SendCode` shape in turn and takes the
first the instance accepts. That is a fallback and should stay one: trying all of them can
make an instance send on a channel nobody asked for, so every use fires a
`scraper_2fa_delivery_undetected` telemetry event with the hostname — that event is the list
of 2FA pages still needing a capture.

Either way, **the channel the instance accepted is what the caller is told**. If no shape was
accepted, no code was sent and `twoFaDelivery` is left unset: saying nothing beats sending
someone to watch a phone that will never buzz.

### The device-check interstitial

`/Authentication/SecondaryValidation` does not always answer with the challenge page. Some
instances answer with a shell that loads only `devicecheckcontroller.min.js`, whose whole job is:

```js
// devicecheckcontroller.min.js, verbatim from a live instance
var deviceId = localStorage.getItem(getDeviceIdKey());
if (deviceId) $.ajax({type: "POST", url: makeLink("Authentication/SecondaryValidation/DeviceCheck"),
                      data: {DeviceId: deviceId}, success: onFinalize, error: onFinalize});
else onFinalize();
// onFinalize:
$$WPUtil.TryRedirect(makeLink(backToUri + "?ranDeviceCheck=1"));
```

That is a remembered-device check, and the redirect at the end of it is where the challenge
actually lives. It happens in JS, so following HTTP redirects does not get you there.
`fetchSecondaryValidationPage` makes the hop as a plain GET — we never have a remembered device
id, which is the branch where MyChart's own controller skips the `DeviceCheck` POST.

Measured on `mychart.tgh.org`, same session, both 200:

| | bytes | `secondaryvalidationcontroller` | `TwoFactorSettings` | masked contact |
| --- | --- | --- | --- | --- |
| `/Authentication/SecondaryValidation` | 30,303 | no | no | no |
| …`?ranDeviceCheck=1` | 114,204 | yes | yes | yes |

Reading the shell as the challenge page is what #670 was: `has_secondaryvalidationcontroller=false`
and `{"hasEmail":false,"hasSms":false}` because none of it is on the page being read, which left
brute-forcing `SendCode` as the only way through and made the reported `twoFaDelivery` a guess.

`fake-mychart` does not serve the interstitial yet, so the hop is covered by the scripted-transport
tests in [`__tests__/loginFlow.unit.test.ts`](__tests__/loginFlow.unit.test.ts) rather than against
the fake.

## Custom login portals

Some health systems put their own login portal in front of MyChart and SSO into it.
[`customPortals.ts`](customPortals.ts) lists them, one file each, and is the only place the rest
of the code asks about them:

- `myChartUserPassLogin` and `complete2faFlow` hand a portal's hosts to its `login` and
  `complete2fa`.
- `supportsPasskeyAndTotp` is false for them. A MyChart passkey or authenticator registered
  behind the portal would never be used, so `setupPasskey` and `setupTotp` refuse and the
  clients don't offer them.
- `canonicalHostname` files every host of one portal under its first, so the MCPB doesn't turn
  one login into two accounts.
- A portal that remembers a device leaves the id on `mychartRequest.trustedDeviceId`. Each
  client saves it with the account's other secrets (the MCPB's keystore, the CLI's
  `.totp-secrets/`, the app's secure store) and passes it back as `trustedDeviceId` to
  `myChartUserPassLogin`, `machineLogin` and `humanLogin`.

To add one: write its file exporting a `CustomPortal`, and add it to `PORTALS`.

## Stanford Health Care

Stanford ([`stanford.ts`](stanford.ts)) is a custom login portal for
`myhealth.stanfordhealthcare.org` (the host the directory lists, and the one accounts are filed
under) and `mychart.stanfordhealthcare.org`. After the SSO hop the
session is a stock Epic MyChart at `/myhealth_sso`, and every other scraper works unchanged.
Contributed in a community fork (`thehesiod-forks/openrecord`) and tested there on one
account. Here only the unauthenticated behaviour below was probed.

- **Failure is in the body, not the status.** The portal answers HTTP 200 either way; a
  rejected login carries `meta: {code: 401, errorCode: …, errorMessage: …}` (an unknown
  username gives `1000` / `USER_MISSING_ERROR`).
- **A signed-out request never reaches a login page.** `/myhealth_sso/Authentication/Login`
  302s on to a 200 `custom/referringpage.asp?…&errorNamespace=AuthError&errorKey=genericloginfailed`,
  with nothing login-like in the body. So the SSO hop is judged by `/Home`, and
  `SIGNED_OUT_URL_RE` (`../core/signedOutPage.ts`) counts that page as an expired session.
- **`deviceId` is what skips 2FA.** The web app keeps a random one in localStorage, and the
  portal stops asking once it has passed 2FA. It is the `trustedDeviceId` above; without a
  saved one, the login mints a new id and needs a code.
- **The masked contact for 2FA delivery is read out of the login JSON** with the same
  regexes as the MyChart 2FA page ([`maskedContact.ts`](maskedContact.ts)). Email is
  preferred, and SMS is used only when no email is found.

## TOTP

MyChart supports authenticator-app 2FA alongside email and SMS, which is what makes fully
autonomous login possible — no inbox access required.

- **The two methods are OR, not AND.** MyChart's security settings expose "Verify with
  email or text message" and "Verify with authenticator app" as independent switches, with
  "one or more of these methods is required". With both on, the login page offers a choice;
  with only one on, it defaults to that one.
- **With TOTP, `SendCode` is skipped entirely** — the code is generated locally from the
  stored secret, so no email is ever triggered.
- Standard TOTP: HMAC-SHA1, 6 digits, 30-second period, Base32 secret. Generated by
  `totp-generator`; [`totp.ts`](totp.ts) also parses the `otpauth://` URI out of the setup
  QR code.
- The setup flow mirrors the portal's: check current settings → re-verify the password →
  fetch the QR payload (which carries the secret) → verify a generated code → finalize the
  opt-in.
- Combined with the trust-device cookie: first login needs a code, the next 30–90 days need
  nothing, and after that the code is generated silently.

CLI flags for all of this are in [`docs/cli.md`](../../../docs/cli.md#totp-management).

## Passkeys

[`softwareAuthenticator.ts`](softwareAuthenticator.ts) is a **software WebAuthn
authenticator** — it does what `navigator.credentials.create` / `.get` do in a browser,
with an ECDSA P-256 key pair held in a local credential file. That is what lets a headless
client log in with a passkey and skip 2FA entirely.

- **The challenge must be re-encoded.** WebAuthn requires the `challenge` in
  `clientDataJSON` to be **base64url**; MyChart sends it as standard base64. Convert before
  building `clientDataJSON` or every assertion is rejected.
- **The signature counter desyncs, and it is recoverable.** MyChart enforces a
  strictly-increasing WebAuthn counter. The local value falls behind when a login advanced
  the server but the bumped value was never persisted, or when the same passkey is used from
  another device; the server then rejects the assertion as `invalid_login`, which is
  indistinguishable from a bad credential. [`passkeyLoginRetry.ts`](passkeyLoginRetry.ts)
  treats an `invalid_login` as a possible mismatch and retries with the counter bumped, up
  to 10 times. Callers **must persist the credential after a successful login**, or the next
  one starts the dance again.
- **Registration cannot name the credential; a second request can.** `CreatePasskey` takes
  `{rawId, attestationData, clientDataJSON, indexForDefaultName}` and nothing else, and MyChart
  derives the name from that index — "Passkey 2". `RenamePasskey` with `{rawId, newName}` is the
  only way to change it, so `setupPasskey(req, name)` registers and then renames, and a failed
  rename is logged and ignored rather than withdrawing a passkey that is already live. See
  [Naming a passkey](#naming-a-passkey).
- **A `CreatePasskey` answer with no sign it worked is checked by reading the list back.**
  Success is passkey metadata or a `success` flag; on a 200 with neither, `setupPasskey` reads
  `LoadPasskeyInfo` and throws `MYCHART_WRITE_NOT_CONFIRMED` when the list doesn't show the new
  credential (by `rawId`, standard or URL-safe base64), rather than hand over a passkey that
  fails at the first login. A list that can't be read settles nothing, so the credential is
  returned as before rather than a passkey that may be live thrown away.
- Registration and login are separate endpoint families: `/api/passkey-management/*`
  (enrollment, authenticated) versus `/Authentication/Login/GetPasskeyGetParams` +
  `DoLogin` with `Type: "PasskeyLogin"` (login, unauthenticated).
- The passkey and TOTP endpoints are deliberately logged **status-only**: their headers
  carry `Set-Cookie` and their bodies carry WebAuthn challenges and the TOTP secret.
- **Enrollment says why it failed in a code, not in prose.** `setupPasskey` throws a
  [`CredentialSetupError`](credentialSetupError.ts) for every failure — it returned a bare
  `null` for all of them until #669, and `register_passkey` characterised that null as an
  instance that disables portal registration, which on the one instance where the message
  was seen was a failed `/Home/CSRFToken` (registration worked on the next attempt).
  `setupTotp` carries the same codes on its result — except `MYCHART_SESSION_EXPIRED`, which
  `makeAuthenticatedRequest` throws for a session it cannot renew and neither flow catches, so
  a caller checks the result *and* catches. **Nothing here claims an instance
  disables passkey registration**: no instance has been observed doing so, and no answer
  from `GenerateCreateRequest` says it. The per-cause table is in
  [`docs/error-codes.md`](../../../docs/error-codes.md#credential-setup).

### Naming a passkey

A patient auditing their MyChart security settings has to be able to tell this product's
credential from the ones they added on their own phone or laptop, or they cannot confidently
revoke the right one. MyChart's own default name makes that impossible, so every client
registers under a name — `DEFAULT_PASSKEY_NAME` in
[`clients/shared/capabilities/registry/accountSecurity.ts`](../../../clients/shared/capabilities/registry/accountSecurity.ts),
overridable per call (`register_passkey`'s `name` argument, `setupPasskey(req, name)`).

**What the request contract is, and how it is known.** The passkey settings page is a React
activity, so its caller is readable in `scripts/lib/pxbuild/epic.px.client.passkey-management.js`,
which most instances serve unauthenticated (see
[SCRAPING.md](../../SCRAPING.md#finding-the-request-the-web-ui-sends)). Read on **9 live
instances** (2026-12-07, both captured web builds), all of them identical:

- `CreatePasskey` is called with `{rawId, attestationData, clientDataJSON, indexForDefaultName}`.
  There is no name, nickname or display-name field anywhere in the registration path.
- `RenamePasskey` is called with `{rawId, newName}`.
- The page's own rename form requires a name and caps it at **50 characters**
  (`PASSKEY_NAME_MAX_LENGTH`) with an invalid-character check.
- `indexForDefaultName` is where the default comes from: the page computes it by parsing the
  trailing number off every existing passkey's name and adding one, which is what
  `setupPasskey` does with `excludeCredentials.length + 1`.

**What the server actually does**, exercised against **one real account** (November 2025 release,
2026-12-07). Reading the bundle gives the request; only this gives the answers, and two of them
are not what the form implies. fake-mychart matches all of it:

| Sent to `RenamePasskey` | Answer |
| --- | --- |
| `{rawId, newName}`, rawId on the account | 200 `{success:true, data:{name, rawId, createdOnDevice, creationInstant}}` |
| a `rawId` the account does not have | 200 `{success:true}` — **a silent no-op**, so `true` is not proof of a rename |
| `name` in place of `newName` | 200 `{success:false, errors:['Missing required parameters']}` — note 200, not 4xx |
| a `newName` of 96 characters | 200 success, **stored truncated to 50**; nothing rejects it |

Registering with no name produced `Passkey 8` on an account that already had 7 credentials,
confirming the `indexForDefaultName` arithmetic end to end. `createdOnDevice` is derived from the
request's User-Agent, so the patient sees our browser headers there (`Mac - Google Chrome`) —
the name is the only part of that row this library chooses.

`LoadAuthenticationInfo` is the one endpoint in that family no scraper here calls.

**A live entry carries four fields** — `name`, `rawId`, `createdOnDevice`, `creationInstant`.
fake-mychart's entries also carry `lastUsedInstant` and `signCount`, which no real instance
returned; its settings page renders `lastUsedInstant`, so correcting that is a change to the fake's
own UI and is left to its own PR.

**What a bad assertion gets is still unobserved.** fake-mychart does verify one — it keeps the
COSE public key out of the attestation and checks the challenge, origin, `rpIdHash` and signature
at `DoLogin`, so `softwareAuthenticator.ts` is exercised for real against it. But it answers every
refusal with the same `login failed` page a replayed counter gets, because no probe has ever sent
a real instance a bad signature to find out what it says. So the fake proves our signing works; it
cannot tell us how Epic reports it when it doesn't.

## Login modes: machine vs human

[`loginModes.ts`](loginModes.ts) holds the ladder every client signs in with from stored
credentials: **saved passkey (with counter retry) → username + password → TOTP-secret 2FA**. It
has two entry points, split by who asked:

- **`machineLogin`**: nobody is waiting, as in session renewal mid-request or background jobs.
  It passes `skipSendCode`, so MyChart never sends a code. A 2FA wall with no TOTP secret
  returns `needs_human`.
- **`humanLogin`**: a person asked, including through a Claude tool call. At that same wall it
  makes MyChart send a code and returns `need_2fa` with the half-finished request, which the
  caller completes with `complete2faFlow`.

A code may only be sent by a caller that keeps the pending login and can accept the code. The
renewal hook (`wireSilentReauthentication`) is always machine mode. Which client path is which:
[`docs/login-modes.md`](../../../docs/login-modes.md).

### Which chart the session landed on: `activePatient`

A `logged_in` outcome from either entry point carries `activePatient` — `isAccountHolder`,
`recordId`, and the patient's `name`, `dob` and `mrn`. A caller whose rule is "only ever read
the account holder's own chart" reads it instead of spending a request on
`discoverProxyTargets` or `verifyActiveProxyTarget` after every sign-in.

Every field is nullable, and **`null` means "the portal didn't say"** — never "no proxy
access". `isAccountHolder` is three-valued for the same reason `ProxyTarget.selectionKnown`
exists: a caller that must not store one person's records against another refuses on `null`
exactly as it refuses on `false`.

It costs nothing: it is read off the page the login already fetched. When that page is `/Home`
it carries the print header (`activePatient.ts` reads it with the profile scraper's own
`parseProfileHtml`) and the patient selector (`../proxy/homeProxyHtml.ts`). A login that ended
elsewhere — the Terms & Conditions wall, an instance whose post-2FA landing page is not Home —
yields all nulls.

The login never spends a request to fill a null. A caller that needs one settled calls
`discoverProxyTargets` itself: `GET /ProxySwitch` is the one patient-list surface captured from
live instances, and a single-record account answers it with a one-entry list flagged `IsSelf`.

**Whether a new session starts on the account holder is not guaranteed.** It is what
fake-mychart models and what [`../core/sessionRenewal.ts`](../core/sessionRenewal.ts) assumes
when it re-arms a proxy context after a re-login, but it has never been confirmed against a
live proxy-capable instance. That is why the identity is returned rather than documented as a
promise.

### What one real instance actually served

Probed on one real Epic instance with a passkey (no 2FA code sent), on an account with a
single record. The host is not named here — it would say whose chart was read. **N = 1
instance**, and nothing below is evidence about a proxy-capable account.

- **`DoLogin` really does end on the full `/Home` body.** `POST …/Login/DoLogin` answers 302
  and the chain lands on a 113KB `/Home` — `md_home_index`, print header and all. So the free
  read returned `name`, `dob` and `mrn`. This was inference before; it is now measured.
- **`isAccountHolder` still came back `null`** — see [`../proxy/homeProxyHtml.ts`](../proxy/homeProxyHtml.ts)
  for what that page carries instead of the guessed anchors. On this instance a caller that
  must know has to call `discoverProxyTargets`.
- **`/ProxySwitch` answered a single-record account with a one-entry list**, `IsSelf` and
  `IsSelected` both true, and a 90-character opaque id — confirming on a third instance what
  `fake-mychart` already models.
