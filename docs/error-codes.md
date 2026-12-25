# Error codes

Every failure this library reports carries a stable code. `shared/errorCodes.ts` is the enum,
this file is the contract, and `errorCodes.unit.test.ts` fails the build if they drift apart.

## Why

A consumer has to tell one failure from another: a host we don't scrape needs different words to
the person than a MyChart that didn't answer, and an operator reading a log needs to know which
arrived. Before these codes the only signals were `err.message` and `err.name`:

- **The message is prose.** It gets reworded — `NoSchedulingSelectionError`'s own comment says it
  exists so the probe need not match on one. A consumer matching `/\bnot supported\b/` on a message
  breaks silently the day someone edits the string, and silently is the whole problem: the person
  sees the wrong explanation and nothing logs that we guessed.
- **`err.name` is `Error` for most of it.** A blocked host, a WAF block page, and a parse failure
  all arrive with the same name.
- **Half the failures are not thrown at all.** `myChartUserPassLogin` returns
  `{ state: 'error', error: '<prose>' }`, and three of the 2FA paths used to return `state: 'error'`
  with no explanation whatsoever.

## What you get

| Where | Field |
| --- | --- |
| Anything thrown | `err.code`, or `myChartErrorCode(err)` for a narrowed, validated read |
| `LoginResult`, `TwoFaResult` | `code` on every `state: 'error'` |
| `MachineLoginOutcome`, `HumanLoginOutcome` | `code` on `failed`, `needs_human`, `invalid_login` |
| Our own telemetry | `ErrorReport.code` |

To branch on a code, compare against `MyChartErrors`, each code by its name without the prefix,
so TypeScript checks the name: `if (code === MyChartErrors.UNSUPPORTED_HOST)`.

`myChartErrorCode(err)` returns `null` when this library did not classify the failure — a bug of
ours, a platform error, a consumer's own throw. **Null is the honest answer**: map it to your own
"unknown" rather than take a neighbouring code that means something specific.

## The safety contract

**`code`, `status`, `path` and `message` never carry chart data.** They are what logs and error
reporting read, here and in a consumer's own stack. Only `DetailedError.detailedMessage` may name a
patient, a family member, a document, a provider, or what a MyChart page said — it is for the user
and for Claude, and it does not belong in a log line. See
[Error messages](architecture.md#error-messages-shareddetailederrorts).

So a consumer can log `{ code, status, path, message }` from anything this library throws. That is
the point of the split: detail for the operator, nothing identifying in it.

## Stability

A code never changes meaning or spelling without a major version of `mychart-cli`. Adding one is a
minor. A consumer that branches on a code it knows, and falls back to its own "unknown" for the
rest, keeps working across minors.

## The codes

### What MyChart answered with

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_HTTP_ERROR` | A non-2xx status; `status` says which | Yes |
| `MYCHART_ERROR_PAGE` | Epic's own ASP.NET error page, served 200 or pointed at by a redirect | Yes |
| `MYCHART_WAF_BLOCKED` | The firewall in front of MyChart rejected the request; MyChart never saw it | Yes |
| `MYCHART_ACTIVITY_NOT_SERVED` | An activity page that is the payload (`/Billing/Summary`) redirected to Home: this account or organization does not offer it, so nothing was read — not an empty result | No |

### Never reached MyChart at all

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_TIMEOUT` | The host took the connection and did not answer inside the two-minute deadline | Yes |
| `MYCHART_NETWORK` | No answer at all: DNS, a refused or reset connection, an unreachable host | Yes |
| `MYCHART_TLS` | The TLS handshake failed — expired, self-signed or wrong-host certificate, no shared protocol | Not usefully |

All three arrive from the platform as `TypeError: fetch failed`. `scrapers/http.ts` is the only
place that can still see the cause, so it is the only place that names it; the platform's own code
(`ENOTFOUND`, `ERR_TLS_CERT_ALTNAME_INVALID`) is in the message and the original error is on
`cause`. The host is named, never the path — a download URL carries a one-time key.

### Session and tokens

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_SESSION_EXPIRED` | Expired and could not be renewed automatically | No — sign in again |
| `MYCHART_NO_VERIFICATION_TOKEN` | A page carried no antiforgery token, so its API would refuse every call | Yes |

### The host

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_UNSUPPORTED_HOST` | This library does not scrape this host (a portal aggregator, not an instance) | Never |
| `MYCHART_MOUNT_NOT_FOUND` | No MyChart mount found under the host | Not usefully |

### Signing in

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_INVALID_LOGIN` | MyChart rejected the username and password | No — ask again |
| `MYCHART_NO_CREDENTIALS` | Nothing stored can sign in | No |
| `MYCHART_2FA_REQUIRED` | A code is wanted and nothing stored can answer it | No — a person must sign in |
| `MYCHART_TOTP_REJECTED` | MyChart rejected the code from a TOTP secret, stored or just issued | No |
| `MYCHART_INVALID_2FA_CODE` | MyChart rejected the 2FA code it was given | No — ask for it again |
| `MYCHART_TERMS_ACCEPT_FAILED` | Terms blocked the sign-in and the attempt to accept them failed | Yes |
| `MYCHART_PASSKEY_UNAVAILABLE` | The instance does not offer passkey sign-in | Never for this host |
| `MYCHART_PASSKEY_CHALLENGE_FAILED` | MyChart would not issue a WebAuthn challenge — signing in, or registering | Yes |
| `MYCHART_PASSKEY_REJECTED` | The stored passkey itself was rejected, after the counter retries | No — register a new one |
| `MYCHART_2FA_ENROLLMENT_REQUIRED` | The account must finish two-step enrollment in the portal first | No |
| `MYCHART_CREDENTIAL_SETUP_UNSUPPORTED` | The health system signs in through its own portal, so an enrolled credential would never be used | Never for this host |
| `MYCHART_TOTP_ALREADY_ENABLED` | TOTP is on, so MyChart will not show the secret again | No — turn it off in the portal first |
| `MYCHART_UNEXPECTED_PAGE` | The sign-in ended somewhere this library does not recognise | Not usefully |

`MYCHART_UNEXPECTED_PAGE` is honest rather than useful, and that is deliberate: it is the code to
count in a dashboard and grep for when a host needs new work, instead of a plausible-looking cause
we made up.

### Credential setup

`setupPasskey` throws for every failure and `setupTotp` returns a `code` beside its null secret —
both used to hand the caller a bare null, which is how `register_passkey` came to tell patients
their instance disables portal passkey registration whenever the CSRF step at the top of the flow
had failed (issue #669). The codes they use:

| Cause | Code |
| --- | --- |
| No antiforgery token for the session | `MYCHART_NO_VERIFICATION_TOKEN` |
| The session expired and could not be renewed (a throw from both, see below) | `MYCHART_SESSION_EXPIRED` |
| An endpoint answered a non-200 (`status` and `path` are on the error) | `MYCHART_HTTP_ERROR` |
| 200, but no WebAuthn creation options to sign | `MYCHART_PASSKEY_CHALLENGE_FAILED` |
| A host behind its own login portal, where a credential would never be used | `MYCHART_CREDENTIAL_SETUP_UNSUPPORTED` |
| The password MyChart was re-asked for was rejected | `MYCHART_INVALID_LOGIN` |
| TOTP is already on | `MYCHART_TOTP_ALREADY_ENABLED` |
| MyChart rejected the code generated from the new secret | `MYCHART_TOTP_REJECTED` |
| An answer carrying no secret field this library knows | `MYCHART_NOT_IMPLEMENTED` |

**Nothing here says the instance disables passkey registration.** No instance has been observed
doing so, and no answer from `GenerateCreateRequest` says it — so the library reports what it
actually saw (a status, or no challenge) and leaves the rest unclaimed.

`MYCHART_SESSION_EXPIRED` is the one cause `setupTotp` does not return beside a null secret.
`makeAuthenticatedRequest` throws for a session it cannot renew and neither flow catches it, so
both surface it as a throw — including from the CSRF fetch that opens both flows, which is where a
dead session is met first. A `setup_totp` caller therefore catches as well as checking `code`.

A 500 from `GetTwoFactorInfo` is `MYCHART_HTTP_ERROR` for the same reason. This library read it as
"the authenticator feature is switched off" from April 2026, on no recorded instance, and that
reading made the failure permanent for the host — when a 500 is the status for a server that broke
and is worth retrying. The hint that the instance may not offer authenticator setup now lives in
the message, where a consumer shows it and does not branch on it.

### Patient records (proxy access)

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_PROXY_DISCOVERY_FAILED` | Which records this account can reach could not be determined | Yes |
| `MYCHART_ACCOUNT_OWNER_NOT_SELECTED` | `ensureAccountOwnerIsSelected` could not make the account holder's own record the active one, or the portal can't tell whether it is | Not usefully |

Not the same as reaching none, which is an empty list and no error. Whether the session is on the
account holder's own chart is unknown, so nothing may be read on the assumption that it is — see
[`scrapers/myChart/proxy/`](../scrapers/myChart/proxy/README.md).

### Documents and files

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_NO_SUCH_DOCUMENT` | The lookup answered with a literal `null` | Never |
| `MYCHART_DOCUMENT_NOT_RELEASED` | Listed, but MyChart serves no file for it | Not usefully |
| `MYCHART_DOWNLOAD_FAILED` | The download answered with an empty body or a web page | Yes |

### EHI export and record releases

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_NO_SUCH_RELEASE` | The record holds no release under that `releaseId` | Never |
| `MYCHART_RELEASE_NOT_READY` | Held, but no `documentId` yet — still being built, or MyChart says outright it is not downloadable | Only while it is being built |
| `MYCHART_EHI_EXPORT_UNAVAILABLE` | This instance serves the activity but publishes no EHI export template | Never |
| `MYCHART_NO_SUCH_EHI_TEMPLATE` | The template named is not offered, or several are and none was named | No — name one it offers |
| `MYCHART_EHI_EXPORT_EXISTS` | A request is already on file, so a second was not submitted | Never |
| `MYCHART_WRITE_NOT_CONFIRMED` | A write answered success and the read-back does not show it: what it created is not listed, or what it removed still is | Not usefully |

`MYCHART_WRITE_NOT_CONFIRMED` is the code for what makes an unwatched write dangerous: an endpoint
that ignored the body still answers 200. `request_ehi_export` reads Requested Records before and
after submitting, and raises this rather than reporting an export that is not coming.

### Before login

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_PRELOGIN_ENDPOINT_FAILED` | A pre-login endpoint did not answer with its data | Yes |
| `MYCHART_NO_SCHEDULING_SELECTION` | The instance does not offer that specialty, provider, reason for visit, reschedule or cancellation — or more than one fits and none was named | No — name one it offers |
| `MYCHART_NOT_IMPLEMENTED` | A shape this library cannot handle yet; not the instance's fault | No |

### Scheduling

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_SLOT_UNAVAILABLE` | The time is not in a fresh search, or MyChart would not hold it | No — search again and pick another |
| `MYCHART_SCHEDULING_REFUSED` | MyChart refused the booking or cancellation itself: `StopScheduling`, or `Success: false` on review, booking or cancel (quoted) | Not usefully |
| `MYCHART_SCHEDULING_QUESTIONS_REQUIRED` | The visit type asks screening questions, which this library does not answer | Never — book in MyChart |
| `MYCHART_SCHEDULING_DETAILS_REQUIRED` | The instance requires comments, a reschedule reason or a cancel reason that was missing, not offered or too long | Yes, with them |

All four leave nothing booked or cancelled. A booking MyChart accepted but Upcoming Visits does not
list, or a cancellation it accepted but Upcoming Visits still lists, is `MYCHART_WRITE_NOT_CONFIRMED`,
above.

## Adding one

1. Add it to `MYCHART_ERROR_CODES` with a one-line comment saying what it means.
2. Add a row above, in the right section, with whether retrying can help.
3. Throw or return it from exactly the condition the row describes.

**Only for a condition we have actually observed.** A code for behaviour nobody has seen is the
same mistake as modelling it in fake-mychart: it reads as evidence in a dashboard. There is no
`MYCHART_RATE_LIMITED` because nothing in this repo has yet seen MyChart answer 429.
