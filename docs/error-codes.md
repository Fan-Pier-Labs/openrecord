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
| `MYCHART_TOTP_REJECTED` | MyChart rejected the code from the stored TOTP secret | No |
| `MYCHART_INVALID_2FA_CODE` | MyChart rejected the 2FA code it was given | No — ask for it again |
| `MYCHART_TERMS_NOT_ACCEPTED` | Terms & Conditions are up and this login was told not to accept them | No — a person must read them |
| `MYCHART_TERMS_ACCEPT_FAILED` | Terms blocked the sign-in and the attempt to accept them failed | Yes |
| `MYCHART_PASSKEY_UNAVAILABLE` | The instance does not offer passkey sign-in | Never for this host |
| `MYCHART_PASSKEY_CHALLENGE_FAILED` | It offers passkeys but would not issue a challenge | Yes |
| `MYCHART_PASSKEY_REJECTED` | The stored passkey itself was rejected, after the counter retries | No — register a new one |
| `MYCHART_2FA_ENROLLMENT_REQUIRED` | The account must finish two-step enrollment in the portal first | No |
| `MYCHART_UNEXPECTED_PAGE` | The sign-in ended somewhere this library does not recognise | Not usefully |

`MYCHART_UNEXPECTED_PAGE` is honest rather than useful, and that is deliberate: it is the code to
count in a dashboard and grep for when a host needs new work, instead of a plausible-looking cause
we made up.

### Documents and files

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_NO_SUCH_DOCUMENT` | The lookup answered with a literal `null` | Never |
| `MYCHART_DOCUMENT_NOT_RELEASED` | Listed, but MyChart serves no file for it | Not usefully |
| `MYCHART_DOWNLOAD_FAILED` | The download answered with an empty body or a web page | Yes |

### Record releases and the EHI export

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_EHI_EXPORT_UNAVAILABLE` | The activity is served but offers no EHI export: no template and no whole-record export | Never |
| `MYCHART_EHI_EXPORT_ALREADY_REQUESTED` | One request is already on file; MyChart allows one at a time | No — read the one on file |
| `MYCHART_NO_SUCH_EHI_TEMPLATE` | The template asked for is not offered, or several are and none was named | No — name one it offers |
| `MYCHART_WRITE_NOT_CONFIRMED` | A write answered success and the read-back after it does not list what it created | Not usefully |

`MYCHART_WRITE_NOT_CONFIRMED` is the code for the failure that makes an unwatched write dangerous:
an endpoint that ignored the body still answers 200. `request_ehi_export` reads Requested Records
before and after submitting and raises this rather than reporting an export that is not coming.

### Before login

| Code | Means | Retry? |
| --- | --- | --- |
| `MYCHART_PRELOGIN_ENDPOINT_FAILED` | A pre-login endpoint did not answer with its data | Yes |
| `MYCHART_NO_SCHEDULING_SELECTION` | The instance does not offer that specialty or reason for visit | Never |
| `MYCHART_NOT_IMPLEMENTED` | A shape this library cannot handle yet; not the instance's fault | No |

## Adding one

1. Add it to `MYCHART_ERROR_CODES` with a one-line comment saying what it means.
2. Add a row above, in the right section, with whether retrying can help.
3. Throw or return it from exactly the condition the row describes.

**Only for a condition we have actually observed.** A code for behaviour nobody has seen is the
same mistake as modelling it in fake-mychart: it reads as evidence in a dashboard. There is no
`MYCHART_RATE_LIMITED` because nothing in this repo has yet seen MyChart answer 429.
