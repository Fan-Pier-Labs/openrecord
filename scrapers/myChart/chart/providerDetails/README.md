# `providerDetails`

One provider's profile: credentials, specialties, NPI, clinic locations, state licenses and
photo URL. This is the "provider-profile capability" the care team README held the bio
fields back for: a clinic address and a license describe a provider, not a care team.

| | |
| --- | --- |
| **Capabilities** | `get_provider_details` (read) · `get_provider_photo` (read, returns a file) |
| **Source** | [`providerDetails.ts`](providerDetails.ts) · [`providerDetails.processor.ts`](providerDetails.processor.ts) · [`providerPhoto.ts`](providerPhoto.ts) |
| **Activity** | React `/app/providers/details` |

## Endpoints

| Request | Body | Purpose |
| --- | --- | --- |
| `GET /Clinical/CareTeam` | — | antiforgery token |
| `POST /api/Providers/GetProviderBioPrivate` | `{ "id": <provider ID> }` | the bio |

The same call `get_care_team` makes once per linked row; its research (how it was found,
which releases serve it, what an unknown id returns) is in
[`../careTeam/README.md`](../careTeam/README.md). This scraper reuses that README's verified
token page rather than the React details page, which has not been checked as a token source.

`provider_id` is a care team row's `ID`. The care team README records the same endpoint
resolving provider ids from past and upcoming visits and the conversation list on one
instance (57/57), so other ids may work too, but only the care team's is promised.

**An unknown id is an error, not an empty provider.** MyChart answers it with HTTP 500
`{"Message":"An error has occurred."}`; the bio is this capability's payload, so the scraper
does not tolerate that failure and the caller gets a `MyChartResponseError`.

## `get_provider_photo`

`GET <photoUrl>` through `makeAuthenticatedRequest`, the bytes returned as a file like
`download_document`'s. The URL comes from the caller, so it must resolve to the MyChart
instance's own origin (scheme, host and port); anything else is refused before a request is
made, since it would carry the session's cookies elsewhere. The answer must be 2xx, `image/*`,
and between 1 byte and 512 KB, or it is an error: a sign-in page or a 404 is not a photo.

**Seen on 1 real instance.** On mychart.tgh.org, 1 of 3 bios checked carried a `photoUrl`: an
absolute URL on the instance's own origin, `https://<host>/mychart/Image/LoadPublicWithToken?…`
(lower-case `mychart`, though the mount is `MyChart`), answered as a 200×250 `image/jpeg`
through the session. The other two had `photoUrl: ""`, as did every bio captured earlier.
Whether that URL also loads without a session is unchecked. Because its last path segment has
no extension, the file is named `provider-photo.<type>` from the content type. fake-mychart
serves a placeholder at its own `photoUrl` (`/MyChart/Content/Photos/<slug>.jpg`) and 404s
any other slug.

## Notes and research

- `npi` is MyChart's own field and is passed through as sent, including `""`, which is
  what a nurse's, a medical assistant's or a payer's bio carries. (`get_care_team`'s derived
  `npi` turns that `""` into `null`; this one is not derived.)
- Text fields are as MyChart sent them. One downstream consumer saw a specialty arrive
  HTML-escaped (`Allergy &amp; Immunology`) and some `phoneNumber`s wrapped in Unicode bidi
  controls (U+202A–U+202E, U+2066–U+2069). Neither is rewritten here, because a MyChart field is
  never edited in place.
- `photoUrl` is a portal path or an absolute URL on the instance; fetch it through the
  session with `get_provider_photo`.

## Modes: what each mode carries

Rules and drop-reason tags: [`docs/processor-layer-proposal.md`](../../../../docs/processor-layer-proposal.md).

## `get_provider_details`

| Field | What it is | Derived | Standard / JSON | Concise | Reasoning |
| --- | --- | :-: | :-: | :-: | --- |
| `name` | Display name with credentials | — | ✓ | ✓ | Who. |
| `credentials` | "MD", "MD, PhD" | — | ✓ | ✓ | What kind of clinician. |
| `specialties` | Every specialty the bio lists | — | ✓ | ✓ | What they treat. |
| `npi` | NPI in plain digits; `""` for none | — | ✓ | ✓ | The real-world identifier `lookup_npi` takes. |
| `locations[].name`, `.address`, `.phoneNumber` | Where they practise and how to call | — | ✓ | ✓ | How to reach them. |
| `locations[].isInNetwork` | In-network flag | — | ✓ | — | Detail. |
| `licenses[].state`, `.licenseNumber` | State licenses | — | ✓ | — | Verifiable credential; detail. |
| `nameLastFirst`, `gender`, `isInternal` | Sortable name, sex, belongs to this organization | — | ✓ | — | Detail. |
| `photoUrl` | Portal path to the headshot | — | ✓ | — | Needed to fetch the photo; an asset path means nothing to a reader. |
| `aboutMe` | Free-text bio | — | ✓ | — | Empty on every provider captured, but it is prose when present. |
| `locations[].id`, `.recordType`, `.discreteAddress`, `.coordinates`, `.accessRestrictions`, `.telehealthStyles`, `.seesNewPatients`, `.bioSlug`, `.bioId` | Location internals | — | — | — | Internal / duplicates `address`. |
| `staticPhotoUrl`, `bioPath`, `bioSlug`, `bioId`, `id`, `webPageUrl`, `allPublicationsUrl` | Portal links and the bio's own tokens | — | — | — | Asset / portal link / internal. |
| `providerPatientRelation`, `specialtyIds` | Codes | — | — | — | Internal. |
| `race`, `ethnicity`, `languages`, `clinicalInterests`, `videos`, `patientGroupsSeen`, `seesNewPatients`, `standardFilterNames`, `nrxFilterNames`, `managedCareFilterName`, `rating`, `reviews`, `educationEntries`, `publications`, `affiliations`, `keywords`, `boardCertifications`, `hospitalAffiliations`, `completedCulturalTraining`, `specialtySearchTerms` | Bio sections | — | — | — | Always empty on every provider of the instance captured in full; element shapes unseen. |
