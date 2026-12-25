# Processor layer: example output per capability

**Generated** by `bun dev-scripts/generate-processor-examples.ts` against fake-mychart
(Homer Simpson's chart — fake data, nothing real). Do not edit by hand; re-run the script
after changing a processor. Field decisions are in
[`processor-layer-proposal.md`](processor-layer-proposal.md).

Every read capability this server can answer, in all four modes. Raw and JSON examples longer
than 12,000 characters are cut, and say so. The fake's per-session CSRF token is
pinned and the script runs on a frozen clock, so the doc only changes when the output does.
The `public` capabilities are absent: they read CMS's NPI Registry rather than a MyChart,
so this script has nothing to run them against — see [`scrapers/npi/README.md`](../scrapers/npi/README.md).

## Sizes (characters)

| Capability | raw | json | standard | concise |
| --- | ---: | ---: | ---: | ---: |
| `get_profile` | 36870 | 888 | 1149 | 209 |
| `get_health_summary` | 2337 | 394 | 463 | 353 |
| `get_medications` | 18278 | 6894 | 8910 | 1100 |
| `get_allergies` | 495 | 354 | 442 | 415 |
| `get_health_issues` | 1927 | 969 | 1241 | 297 |
| `get_vitals` | 7082 | 1944 | 1349 | 1084 |
| `get_immunizations` | 891 | 601 | 432 | 236 |
| `get_preventive_care` | 5097 | 5146 | 6303 | 354 |
| `get_medical_history` | 1596 | 1178 | 1266 | 501 |
| `get_goals` | 2849 | 942 | 1100 | 1100 |
| `get_upcoming_visits` | 6371 | 2029 | 2548 | 675 |
| `get_past_visits` | 145519 | 42623 | 53629 | 12551 |
| `get_visit_notes` | 353 | 352 | 424 | 247 |
| `get_note_content` | 2714 | 482 | 497 | 497 |
| `get_visit_avs` | 712 | 497 | 526 | 526 |
| `get_scheduling_options` | 14306 | 526 | 540 | 293 |
| `get_lab_results` | 42001 | 17190 | 21363 | 5440 |
| `get_imaging_results` | 42725 | 5210 | 6090 | 2823 |
| `get_messages` | 67450 | 45421 | 55469 | 6390 |
| `get_message_thread` | 3828 | 1489 | 1807 | 1140 |
| `get_message_recipients` | 983 | 862 | 597 | 277 |
| `get_message_topics` | 259 | 239 | 188 | 188 |
| `get_billing` | 82720 | 10627 | 12497 | 3389 |
| `get_insurance` | 2002 | 2056 | 2667 | 433 |
| `get_insurance_benefits` | 55161 | 5175 | 6812 | 2890 |
| `get_insurance_payers` | 1613 | 1936 | 2213 | 502 |
| `get_care_team` | 25061 | 1144 | 855 | 599 |
| `get_provider_details` | 1511 | 487 | 561 | 291 |
| `get_referrals` | 414 | 360 | 413 | 264 |
| `get_letters` | 637 | 577 | 503 | 424 |
| `get_letter_details` | 483 | 460 | 475 | 475 |
| `get_documents` | 33020 | 17436 | 20096 | 1595 |
| `get_upcoming_orders` | 557 | 427 | 381 | 353 |
| `get_questionnaires` | 1634 | 1455 | 1957 | 538 |
| `get_care_journeys` | 228 | 228 | 264 | 264 |
| `get_activity_feed` | 3220 | 1119 | 1429 | 549 |
| `get_education_materials` | 862 | 463 | 391 | 151 |
| `get_ehi_export` | 524 | 165 | 195 | 122 |
| `get_requested_records` | 792 | 840 | 1038 | 576 |
| `get_linked_accounts` | 1828 | 571 | 721 | 278 |
| `get_emergency_contacts` | 2177 | 679 | 833 | 456 |
| `get_notification_preferences` | 7107 | 4433 | 4879 | 839 |
| `get_account_settings` | 8485 | 1283 | 1526 | 510 |

## Examples

### `get_profile`

Patient profile (name, date of birth, medical record number, primary care provider) plus the account email address.

<details>
<summary><code>mode: raw</code> (36870 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/Home",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n  <title>MyChart - Home</title>\n  <style>\n* { margin: 0; padding: 0; box-sizing: border-box; }\nbody { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, sans-serif; background: #f0f2f5; color: #1a1a2e; }\na { color: #1a6fa5; text-decoration: none; }\na:hover { text-decoration: underline; }\n\n/* Header */\n.mc-header { background: #1a5276; color: #fff; height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; position: fixed; top: 0; left: 0; right: 0; z-index: 100; }\n.mc-header .logo { font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }\n.mc-header .logo span { color: #5dade2; }\n.mc-header .user-info { display: flex; align-items: center; gap: 16px; font-size: 14px; }\n.mc-header .user-info a { color: #aed6f1; }\n.mc-header .user-info a:hover { color: #fff; }\n\n/* Layout */\n.mc-layout { display: flex; margin-top: 56px; min-height: calc(100vh - 56px); }\n\n/* Sidebar */\n.mc-sidebar { width: 240px; background: #fff; border-right: 1px solid #dde; padding: 16px 0; position: fixed; top: 56px; bottom: 0; overflow-y: auto; }\n.mc-sidebar .nav-group { margin-bottom: 8px; }\n.mc-sidebar .nav-group-title { font-size: 11px; font-weight: 600; text-transform: uppercase; color: #888; padding: 8px 20px 4px; letter-spacing: 0.5px; }\n.mc-sidebar a { display: flex; align-items: center; gap: 10px; padding: 8px 20px; font-size: 14px; color: #333; transition: background 0.15s; }\n.mc-sidebar a:hover { background: #e8f4fd; text-decoration: none; }\n.mc-sidebar a.active { background: #d4eaf7; color: #1a5276; font-weight: 600; border-right: 3px solid #1a5276; }\n.mc-sidebar .nav-icon { width: 18px; text-align: center; font-size: 15px; }\n\n/* Main content */\n.mc-main { margin-left: 240px; flex: 1; padding: 24px 32px; min-width: 0; }\n.mc-main h1 { font-size: 24px; font-weight: 600; margin-bottom: 20px; color: #1a1a2e; }\n.mc-main h2 { font-size: 18px; font-weight: 600; margin: 20px 0 12px; color: #333; }\n\n/* Cards */\n.card { background: #fff; border-radius: 8px; border: 1px solid #e0e0e0; padding: 16px 20px; margin-bottom: 12px; }\n.card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.06); }\n.card h3 { font-size: 16px; font-weight: 600; margin-bottom: 6px; }\n.card .meta { font-size: 13px; color: #666; margin-top: 4px; }\n.card .detail { font-size: 14px; color: #444; margin-top: 4px; }\n\n/* Grid cards */\n.card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; margin-bottom: 20px; }\n.card-grid .card { margin-bottom: 0; }\n\n/* Dashboard cards */\n.dash-card { background: #fff; border-radius: 8px; border: 1px solid #e0e0e0; padding: 20px; text-align: center; }\n.dash-card .dash-icon { font-size: 32px; margin-bottom: 8px; }\n.dash-card .dash-value { font-size: 24px; font-weight: 700; color: #1a5276; }\n.dash-card .dash-label { font-size: 13px; color: #666; margin-top: 4px; }\n\n/* Badges */\n.badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 600; }\n.badge-red { background: #fde8e8; color: #c0392b; }\n.badge-yellow { background: #fef9e7; color: #b7950b; }\n.badge-green { background: #e8f8f5; color: #1e8449; }\n.badge-blue { background: #d4eaf7; color: #1a5276; }\n.badge-gray { background: #eee; color: #666; }\n\n/* Tables */\ntable { width: 100%; border-collapse: collapse; background: #fff; border-radius: 8px; overflow: hidden; border: 1px solid #e0e0e0; margin-bottom: 16px; }\nth { background: #f7f8fa; text-align: left; padding: 10px 16px; font-size: 13px; font-weight: 600; color: #555; border-bottom: 2px solid #e0e0e0; }\ntd { padding: 10px 16px; font-size: 14px; border-bottom: 1px solid #f0f0f0; }\ntr:last-child td { border-bottom: none; }\ntr:hover td { background: #fafbfc; }\n.abnormal { color: #c0392b; font-weight: 600; }\n\n/* Messages */\n.msg-list { display: flex; flex-direction: column; gap: 2px; }\n.msg-item { background: #fff; border: 1px solid #e0e0e0; border-radius: 8px; padding: 14px 20px; cursor: pointer; transition: background 0.15s; }\n.msg-item:hover { background: #f0f7fd; }\n.msg-item.unread { border-left: 4px solid #1a5276; }\n.msg-subject { font-weight: 600; font-size: 15px; }\n.msg-preview { font-size: 13px; color: #666; margin-top: 2px; }\n.msg-meta { font-size: 12px; color: #999; margin-top: 4px; }\n.msg-thread { background: #fff; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin-top: 16px; display: none; }\n.msg-thread.visible { display: block; }\n.msg-bubble { padding: 12px 16px; border-radius: 12px; margin-bottom: 8px; max-width: 80%; }\n.msg-bubble.provider { background: #f0f2f5; align-self: flex-start; }\n.msg-bubble.patient { background: #d4eaf7; align-self: flex-end; margin-left: auto; }\n.msg-bubble .author { font-weight: 600; font-size: 13px; margin-bottom: 4px; }\n.msg-bubble .time { font-size: 11px; color: #888; margin-top: 4px; }\n.msg-bubble .body { font-size: 14px; line-height: 1.5; }\n\n/* Tabs */\n.tabs { display: flex; gap: 0; border-bottom: 2px solid #e0e0e0; margin-bottom: 20px; }\n.tab { padding: 10px 20px; font-size: 14px; font-weight: 500; color: #666; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -2px; transition: all 0.15s; }\n.tab:hover { color: #1a5276; }\n.tab.active { color: #1a5276; font-weight: 600; border-bottom-color: #1a5276; }\n\n/* Loading */\n.loading { text-align: center; padding: 40px; color: #888; }\n\n/* Print header (scraper compat) */\n.proxy-switcher { position: relative; }\n.proxy-switcher > summary { list-style: none; cursor: pointer; display: flex; align-items: center; gap: 8px; background: #12405e; border: 1px solid #2e6f9c; color: #fff; padding: 6px 12px; border-radius: 999px; font-size: 14px; }\n.proxy-switcher > summary::-webkit-details-marker { display: none; }\n.proxy-switcher > summary:hover { background: #17527a; }\n.proxy-switcher > summary .proxy-switcher-label { color: #aed6f1; font-size: 12px; text-transform: uppercase; letter-spacing: 0.4px; }\n.proxy-switcher > summary .proxy-switcher-caret { color: #aed6f1; font-size: 11px; }\n.proxy-switcher .proxySelectorDropDown { position: absolute; right: 0; top: calc(100% + 8px); background: #fff; border: 1px solid #dde; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.18); min-width: 260px; padding: 6px; z-index: 200; }\n.proxy-switcher .proxySubjectLink { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border-radius: 6px; color: #1a1a2e; text-decoration: none; }\n.proxy-switcher .proxySubjectLink:hover { background: #eef4f9; text-decoration: none; }\n.proxy-switcher .proxySubjectLink.currentContext { background: #e8f4fb; font-weight: 600; }\n.proxy-switcher .proxySubjectLink.currentContext::after { content: 'Viewing'; font-size: 11px; color: #1a6fa5; font-weight: 600; }\n.proxy-switcher .proxy-switcher-heading { padding: 8px 12px 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.4px; color: #888; }\n.printheader { font-size: 13px; color: #666; padding: 8px 0; margin-bottom: 16px; border-bottom: 1px solid #e0e0e0; }\n\n/* Letter detail */\n.letter-body { background: #fff; border: 1px solid #e0e0e0; border-radius: 8px; padding: 24px; line-height: 1.6; }\n.letter-body h2 { margin: 0 0 12px; }\n.letter-body p { margin: 8px 0; }\n\n/* Vitals chart placeholder */\n.vital-chart { display: flex; align-items: flex-end; gap: 4px; height: 60px; margin-top: 8px; }\n.vital-bar { background: #5dade2; border-radius: 3px 3px 0 0; min-width: 24px; }\n</style>\n</head>\n<body>\n  <div class='hidden' style='display:none' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <header class=\"mc-header\">\n    <div class=\"logo\">My<span>Chart</span></div>\n    <div class=\"user-info\">\n      <details class=\"proxy-switcher\">\n      <summary><span class=\"proxy-switcher-label\">Viewing</span><strong>Homer Jay Simpson</strong><span class=\"proxy-switcher-caret\">▾</span></summary>\n      <div class=\"proxySelectorDropDown\">\n        <div class=\"proxy-switcher-heading\">Switch patient record</div>\n        <a class=\"proxySubjectLink currentContext\" data-id=\"WP-2KQZ8XVC5MJH4RTLN9PWY7BDF3SGA6EU1KXNQZ2RVJM8HTCBW5YLDP4FGS7AKEN3QRXZ6UVJ9MTHW1C\" href=\"/MyChart/inside.asp\" aria-label=\"Access your record\"><span class=\"proxySelectorDropDownNameEllipsis\">Homer Jay Simpson</span></a>\n        <a class=\"proxySubjectLink\" data-id=\"WP-7NQK4XZC2VJH8RTLM3PWY6BDF9SGA5EU1KXNQZ7RVJM2HTCBW4YLDP8FGS3AKEN6QRXZ9UVJ5MTHW2C\" href=\"/MyChart/inside.asp?mode=proxyswitch&amp;action=switchcontext&amp;src=0&amp;eid=WP-7NQK4XZC2VJH8RTLM3PWY6BDF9SGA5EU1KXNQZ7RVJM2HTCBW4YLDP8FGS3AKEN6QRXZ9UVJ5MTHW2C\" aria-label=\"Access Bart Simpson's record\"><span class=\"proxySelectorDropDownNameEllipsis\">Bart Simpson</span></a>\n        <a class=\"proxySubjectLink\" data-id=\"WP-3MFTJ9WQ2XKVN7RBZ5HLC8PYDA4GSEU6KMWJ1QRXTV9NZBHFC2LPD7YSGA5EK3UNQXWRJ8MVTZ6HC4\" href=\"/MyChart/inside.asp?mode=proxyswitch&amp;action=switchcontext&amp;src=0&amp;eid=WP-3MFTJ9WQ2XKVN7RBZ5HLC8PYDA4GSEU6KMWJ1QRXTV9NZBHFC2LPD7YSGA5EK3UNQXWRJ8MVTZ6HC4\" aria-label=\"Access Lisa Simpson's record\"><span class=\"proxySelectorDropDownNameEllipsis\">Lisa Simpson</span></a>\n        <a class=\"proxySubjectLink\" data-id=\"WP-9XVKZ2QM7WTNJ5RBH3LFC8PYDA6GSEU4KMWJ1QRXTV2NZBHFC9LPD5YSGA7EK3UNQXWRJ4MVTZ8HC6\" href=\"/MyChart/inside.asp?mode=proxyswitch&amp;action=switchcontext&amp;src=0&amp;eid=WP-9XVKZ2QM7WTNJ5RBH3LFC8PYDA6GSEU4KMWJ1QRXTV2NZBHFC9LPD5YSGA7EK3UNQXWRJ4MVTZ8HC6\" aria-label=\"Access Maggie Simpson's record\"><span class=\"proxySelectorDropDownNameEllipsis\">Maggie Simpson</span></a>\n        <a class=\"proxySubjectLink\" data-id=\"WP-5HCQ8NWZ3KTVJ2RBM7LFX9PYDA1GSEU4KMWJ6QRXTV8NZBHFC3LPD2YSGA9EK7UNQXWRJ5MVTZ1HC8\" href=\"/MyChart/inside.asp?mode=proxyswitch&amp;action=switchcontext&amp;src=0&amp;eid=WP-5HCQ8NWZ3KTVJ2RBM7LFX9PYDA1GSEU4KMWJ6QRXTV8NZBHFC3LPD2YSGA9EK7UNQXWRJ5MVTZ1HC8\" aria-label=\"Access Lisa (Shelbyville Clinic)'s record\"><span class=\"proxySelectorDropDownNameEllipsis\">Lisa (Shelbyville Clinic)</span></a>\n      </div>\n    </details>\n      <a href=\"/MyChart/Authentication/Login\">Sign out</a>\n    </div>\n  </header>\n  <div class=\"mc-layout\">\n    <nav class=\"mc-sidebar\">\n    <div class=\"nav-group\">\n      <div class=\"nav-group-title\">Overview</div>\n      \n        <a href=\"/MyChart/Home\" class=\"active\">\n          <span class=\"nav-icon\">🏠</span>Home\n        </a>\n      \n        <a href=\"/MyChart/Messaging\" class=\"\">\n          <span class=\"nav-icon\">💬</span>Messages\n        </a>\n      \n        <a href=\"/MyChart/Visits\" class=\"\">\n          <span class=\"nav-icon\">📅</span>Visits\n        </a>\n      \n    </div>\n  \n    <div class=\"nav-group\">\n      <div class=\"nav-group-title\">Health</div>\n      \n        <a href=\"/MyChart/TestResults\" class=\"\">\n          <span class=\"nav-icon\">🧪</span>Test Results\n        </a>\n   
… (truncated; 27265 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (1149 chars)</summary>

- **name**: Homer Jay Simpson
- **dob**: 05/12/1956
- **mrn**: 742
- **pcp**: Dr. Julius Hibbert, MD

## SecureCommunicationInfo

- **EmailAddress**: homer.simpson@springfieldnuclear.example.com
- **MobilePhone**: (empty)
- **HomePhone**: (555) 636-2700
- **WorkPhone**: (555) 511-7000
- **PreferredDevice**: (empty)

## PermanentAddress

- **FormattedValues**: 742 Evergreen Terrace, Springfield, NT 49007
- **Street**: 742 Evergreen Terrace
- **City**: Springfield

### State

- **Title**: North Takoma
- **Zip**: 49007

### Country

- **Title**: United States of America
- **HouseNumber**: (empty)
- **Building**: (empty)
- **Floor**: (empty)
- **Unit**: (empty)
- **PhoneNumber**: (none)

## TemporaryAddress

- **FormattedValues**: (none)
- **Street**: (empty)
- **City**: (empty)

### State

- **Title**: (empty)
- **Zip**: (empty)

### Country

- **Title**: (empty)
- **HouseNumber**: (empty)
- **Building**: (empty)
- **Floor**: (empty)
- **Unit**: (empty)
- **PhoneNumber**: (empty)
- **StartDateDisplay**: (none)
- **EndDateDisplay**: (none)
- **StartDateISO**: (empty)
- **EndDateISO**: (empty)
- **contactInformationUnavailable**: false

</details>

<details>
<summary><code>mode: concise</code> (209 chars)</summary>

- **name**: Homer Jay Simpson
- **dob**: 05/12/1956
- **mrn**: 742
- **pcp**: Dr. Julius Hibbert, MD
- **EmailAddress**: homer.simpson@springfieldnuclear.example.com
- **contactInformationUnavailable**: false

</details>

<details>
<summary><code>mode: json</code> (888 chars)</summary>

```json
{
  "name": "Homer Jay Simpson",
  "dob": "05/12/1956",
  "mrn": "742",
  "pcp": "Dr. Julius Hibbert, MD",
  "SecureCommunicationInfo": {
    "EmailAddress": "homer.simpson@springfieldnuclear.example.com",
    "MobilePhone": ""
  },
  "HomePhone": "(555) 636-2700",
  "WorkPhone": "(555) 511-7000",
  "PreferredDevice": "",
  "PermanentAddress": {
    "FormattedValues": [
      "742 Evergreen Terrace",
      "Springfield, NT 49007"
    ],
    "Street": "742 Evergreen Terrace",
    "City": "Springfield",
    "State": {
      "Title": "North Takoma"
    },
    "Zip": "49007",
    "Country": {
      "Title": "United States of America"
    },
    "HouseNumber": "",
    "Building": "",
    "Floor": "",
    "Unit": "",
    "PhoneNumber": null
  },
  "TemporaryAddress": {
    "FormattedValues": [],
    "Street": "",
    "City": "",
    "State": {
      "Title": ""
    },
    "Zip": "",
    "Country": {
      "Title": ""
    },
    "HouseNumber": "",
    "Building": "",
    "Floor": "",
    "Unit": "",
    "PhoneNumber": "",
    "StartDateDisplay": null,
    "EndDateDisplay": null,
    "StartDateISO": "",
    "EndDateISO": ""
  },
  "contactInformationUnavailable": false
}
```

</details>

---

### `get_health_summary`

Health summary — vitals snapshot, blood type, smoking status and similar top-level facts.

<details>
<summary><code>mode: raw</code> (2337 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/health-summary/FetchH2GHeader",
      "method": "POST",
      "requestBody": {},
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "lastVisit": {
          "date": "01/10/2026",
          "visitType": "Annual Physical",
          "visitDetailsURL": "",
          "visitCategory": "",
          "openRemotely": false,
          "mode": ""
        },
        "nextVisit": {
          "date": "04/15/2026",
          "visitType": "Annual Physical",
          "visitDetailsURL": "",
          "visitCategory": "",
          "openRemotely": false,
          "mode": ""
        },
        "upcomingVisitsList": [],
        "pastVisitsList": []
      }
    },
    {
      "path": "/api/health-summary/FetchHealthSummary",
      "method": "POST",
      "requestBody": {},
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "header": {
          "patientAge": "69",
          "height": {
            "value": "6' 0\"",
            "dateRecorded": "01/10/2026"
          },
          "weight": {
            "value": "260 lbs",
            "dateRecorded": "01/10/2026"
          },
          "bloodType": "O+"
        },
        "isPatientAdmitted": false,
        "isProxyContext": false,
        "patientFirstName": "Homer",
        "schoolReportInfo": {
          "schoolReportTitle": "",
          "schoolReportID": ""
        },
        "actionPlans": [],
        "canAccessSharingHub": false,
        "quickLinkDictionary": {
          "HealthIssues": "",
          "Allergies": "",
          "Immunizations": "",
          "Visits": "",
          "PreventiveCare": "",
          "SchoolHealthSummary": "",
          "CareJourneyDetails": "",
          "SendAMessage": "",
          "CareTeam": "",
          "MyConditions": ""
        },
        "conditionList": [],
        "journeyList": []
      }
    },
    {
      "path": "/app/health-summary",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\" dir=\"ltr\">\n<head>\n  <title>MyChart</title>\n  <meta http-equiv=\"content-type\" content=\"text/html; charset=utf-8\" />\n</head>\n<body>\n  <div class='hidden' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <div></div>\n</body>\n</html>",
      "purpose": "token"
    }
  ]
}
```

</details>

<details>
<summary><code>mode: standard</code> (463 chars)</summary>

## header

- **patientAge**: 69
- **bloodType**: O+

### height

- **value**: 6' 0"
- **dateRecorded**: 01/10/2026

### weight

- **value**: 260 lbs
- **dateRecorded**: 01/10/2026
- **patientFirstName**: Homer
- **isPatientAdmitted**: false
- **conditionList**: (none)
- **journeyList**: (none)
- **actionPlans**: (none)

## lastVisit

- **date**: 01/10/2026
- **visitType**: Annual Physical

## nextVisit

- **date**: 04/15/2026
- **visitType**: Annual Physical

</details>

<details>
<summary><code>mode: concise</code> (353 chars)</summary>

## header

- **patientAge**: 69
- **bloodType**: O+

### height

- **value**: 6' 0"
- **dateRecorded**: 01/10/2026

### weight

- **value**: 260 lbs
- **dateRecorded**: 01/10/2026
- **isPatientAdmitted**: false

## lastVisit

- **date**: 01/10/2026
- **visitType**: Annual Physical

## nextVisit

- **date**: 04/15/2026
- **visitType**: Annual Physical

</details>

<details>
<summary><code>mode: json</code> (394 chars)</summary>

```json
{
  "header": {
    "patientAge": "69",
    "bloodType": "O+",
    "height": {
      "value": "6' 0\"",
      "dateRecorded": "01/10/2026"
    },
    "weight": {
      "value": "260 lbs",
      "dateRecorded": "01/10/2026"
    }
  },
  "patientFirstName": "Homer",
  "isPatientAdmitted": false,
  "conditionList": [],
  "journeyList": [],
  "actionPlans": [],
  "lastVisit": {
    "date": "01/10/2026",
    "visitType": "Annual Physical"
  },
  "nextVisit": {
    "date": "04/15/2026",
    "visitType": "Annual Physical"
  }
}
```

</details>

---

### `get_medications`

Current medications with dosage, instructions, prescriber and pharmacy.

<details>
<summary><code>mode: raw</code> (18278 chars)</summary>

```json
{
  "communityMembers": [
    {
      "context": 0,
      "isPossiblyFiltered": false,
      "medicationsVerified": false,
      "showPreviousTakingValues": false,
      "isExternal": false,
      "organization": {
        "organizationId": "",
        "organizationName": "",
        "logoUrl": "",
        "isLocal": false,
        "isSSO": false,
        "incompleteH2GSetup": false,
        "address": [],
        "linkType": 0,
        "currentlyLoadingData": false,
        "errorLoadingData": false,
        "hasValidRefreshToken": false,
        "shouldRemindForUpdate": false,
        "showInRefreshBanner": false,
        "disclaimerOverride": false,
        "isMyChartCentral": false
      },
      "prescriptionList": {
        "prescriptions": [
          {
            "target": "",
            "isSigRTL": false,
            "isTranslationFromOrderRTL": false,
            "dateDisplayKey": "",
            "dateToDisplay": "01/15/2026",
            "prescriptionNumber": "",
            "hasFutureStartDate": false,
            "authorizingProvider": {
              "type": 0,
              "hasPhotoOnBlob": false,
              "id": "",
              "name": "Julius Hibbert, MD"
            },
            "orderingProvider": {
              "type": 0,
              "hasPhotoOnBlob": false,
              "id": "",
              "name": "Julius Hibbert, MD"
            },
            "providerDisplayKey": "",
            "showProviderInMedsCard": false,
            "drawProviderDetailsLink": false,
            "isSelected": false,
            "classList": [],
            "isPatientReported": false,
            "showPrescriptionCardBottomDetails": false,
            "showPrescriptionCardBottom": false,
            "showDeleteButton": false,
            "showRefillButton": false,
            "showRefillStatus": false,
            "showWaitingForInsuranceAuth": false,
            "showOrderLevelStatus": false,
            "showBannerMessage": false,
            "showDuplicateWarning": false,
            "showHomeHealthPendingUpdateWarning": false,
            "isAnticoagulationMed": false,
            "isFrequencyPRN": false,
            "criticalMedMessage": "",
            "showSig": false,
            "showPendingUndoDeleteButton": false,
            "showPendingUndoAddButton": false,
            "disableValidation": false,
            "prescriptionListType": 0,
            "organization": {
              "organizationId": "",
              "organizationName": "",
              "logoUrl": "",
              "isLocal": false,
              "isSSO": false,
              "incompleteH2GSetup": false,
              "address": [],
              "linkType": 0,
              "currentlyLoadingData": false,
              "errorLoadingData": false,
              "hasValidRefreshToken": false,
              "shouldRemindForUpdate": false,
              "showInRefreshBanner": false,
              "disclaimerOverride": false,
              "isMyChartCentral": false
            },
            "hasPrescriptionColDetail": false,
            "hasRefillColDetail": false,
            "hasPharmacyColDetail": false,
            "showDrivingDirections": false,
            "showMessagePharmacyAction": false,
            "showCostDetails": false,
            "showPayButton": false,
            "highlightMedIsHidden": false,
            "proxiesWhoCantAccessConfMeds": [],
            "showProxiesWhoCantAccessList": false,
            "showOutpatientPauseWarning": false,
            "outpatientPauseSummary": "",
            "outpatientPauseExtraText": "",
            "outpatientPauseDupMismatchType": 0,
            "refillDetails": {
              "writtenDispenseQuantity": "30",
              "writtenDispenseUnit": "",
              "writtenDispenseAmount": "",
              "daySupply": "30",
              "nextDispenseDate": "",
              "owningPharmacy": {
                "id": "",
                "name": "Kwik-E-Mart Pharmacy",
                "isIntegrated": false,
                "phoneNumber": "(555) 636-2700",
                "formattedAddress": [
                  "742 Evergreen Terrace",
                  "Springfield, NT 49007"
                ],
                "hours": [],
                "supportedDeliveryMethods": [],
                "departmentID": "",
                "hasCreditCardPayments": false,
                "showDrivingDirections": false,
                "isPreferred": false,
                "isPatientMessagingEnabled": false
              },
              "lastDispense": {
                "dispenseQuantity": "",
                "dispenseUnit": "",
                "dispenseAmount": "",
                "dispenseDate": "",
                "amountDue": 0,
                "workRequestFee": 0,
                "workRequestFeeDue": 0,
                "isPaymentValidForDeliveryMethod": false,
                "isRxReady": false,
                "costDetails": {
                  "copay": 0,
                  "formattedCopay": "",
                  "isCopayPending": false,
                  "isBilledToAccount": false,
                  "paymentCards": [],
                  "hasPaymentCard": false
                },
                "dispenseType": 0,
                "delivery": {
                  "shipmentTrackingInfo": [],
                  "formattedAddress": [],
                  "formattedShipDate": ""
                }
              },
              "refillButtonHoverCode": "",
              "refillButtonStatus": 0,
              "refillsRemainingKey": "",
              "refillExpirationDate": "",
              "hasRefillsRemaining": false,
              "refillsRemaining": "",
              "isRefillable": true,
              "refillWarningCode": "",
              "arePharmaciesAvailableForRefill": false,
              "refillStatus": 0,
              "scheduledFillDate": "",
              "externalFillRequestDate": "",
              "showLastDispenseQuantity": false,
              "rxFlags": [],
              "costDetails": {
                "copay": 0,
                "formattedCopay": "",
                "isCopayPending": false,
                "isBilledToAccount": false,
                "paymentCards": [],
                "hasPaymentCard": false
              },
              "currentFillDat": "",
              "doesWorkRequestContainHiddenMed": false
            },
            "formattedDateNoted": "",
            "startDate": "01/15/2026",
            "sig": "Take 1 tablet by mouth as needed for relaxation",
            "sigTranslationFromOrder": "",
            "lastUpdateInstant": "",
            "id": "FAKE-MED-KEY-001",
            "name": "Duff Beer Extract 500mg",
            "patientFriendlyName": {
              "text": "Duff Beer Extract",
              "caption": "",
              "captionType": ""
            },
            "iconPath": "",
            "contentLinkURL": "",
            "pendingUpdateType": 0,
            "isPendingUpdate": false,
            "varianceReason": {
              "comment": "",
              "epic.Core.Data.ICommentable.CommentClientEditable": false
            },
            "varianceComment": "",
            "previousTakingDiffSig": "",
            "isPreviousTakingDiffSigRTL": false,
            "previousTakingDiffSigCSN": "",
            "previousTakingDiffSigInstant": "",
            "isClinicReported": false,
            "medicationKey": "FAKE-MED-KEY-001"
          },
          {
            "target": "",
            "isSigRTL": false,
            "isTranslationFromOrderRTL": false,
            "dateDisplayKey": "",
            "dateToDisplay": "01/15/2026",
            "prescriptionNumber": "",
            "hasFutureStartDate": false,
            "authorizingProvider": {
              "type": 0,
              "hasPhotoOnBlob": false,
              "id": "",
              "name": "Julius Hibbert, MD"
            },
            "orderingProvider": {
              "type": 0,
              "hasPhotoOnBlob": false,
              "id": "",
              "name": "Julius Hibbert, MD"
            },
            "providerDisplayKey": "",
            "showProviderInMedsCard": false,
            "drawProviderDetailsLink": false,
            "isSelected": false,
            "classList": [],
            "isPatientReported": false,
            "showPrescriptionCardBottomDetails": false,
            "showPrescriptionCardBottom": false,
            "showDeleteButton": false,
            "showRefillButton": false,
            "showRefillStatus": false,
            "showWaitingForInsuranceAuth": false,
            "showOrderLevelStatus": false,
            "showBannerMessage": false,
            "showDuplicateWarning": false,
            "showHomeHealthPendingUpdateWarning": false,
            "isAnticoagulationMed": false,
            "isFrequencyPRN": false,
            "criticalMedMessage": "",
            "showSig": false,
            "showPendingUndoDeleteButton": false,
            "showPendingUndoAddButton": false,
            "disableValidation": false,
            "prescriptionListType": 0,
            "organization": {
              "organizationId": "",
              "organizationName": "",
              "logoUrl": "",
              "isLocal": false,
              "isSSO": false,
              "incompleteH2GSetup": false,
              "address": [],
              "linkType": 0,
              "currentlyLoadingData": false,
              "errorLoadingData": false,
              "hasValidRefreshToken": false,
              "shouldRemindForUpdate": false,
              "showInRefreshBanner": false,
              "disclaimerOverride": false,
              "isMyChartCentral": false
            },
            "hasPrescriptionColDetail": false,
            "hasRefillColDetail": false,
            "hasPharmacyColDetail": false,
            "showDrivingDirections": false,
            "showMessagePharmacyAction": false,
            "showCostDetails": false,
            "showPayButton": false,
            "highlightMedIsHidden": false,
            "proxiesWhoCantAccessConfMeds": [],
            "showProxiesWhoCantAccessList": false,
            "showOutpatientPauseWarning": false,
            "outpatientPauseSummary": "",
            "outpatientPauseExtraText": "",
            "outpatientPauseDupMismatchType": 0,
            "refillDetails": {
              "writtenDispenseQuantity": "90",
              "writtenDispenseUnit": "",
              "writtenDispenseAmount": "",
              "daySupply": "90",
              "nextDispenseDate": "",
              "owningPharmacy": {
                "id": "",
                "name": "Kwik-E-Mart Pharmacy",
                "isIntegrated": false,
                "phoneNumber": "(555) 636-2700",
                "formattedAddress": [
                  "742 Evergreen Terrace",
                  "Springfield, NT 49007"
                ],
                "hours": [],
                "supportedDeliveryMethods": [],
                "departmentID": "",
                "hasCreditCardPayments": false,
                "showDrivingDirections": false,
                "isPreferred": false,
                "isPatientMessagingEnabled": false
              },
              "lastDispense": {
                "dispenseQuantity": "",
                "dispenseUnit": "",
                "dispenseAmount": "",
                "dispenseDate": "",
                "amountDue": 0,
                "workRequestFee": 0,
                "workRequestFeeDue": 0,
                "isPaymentValidForDeliveryMethod": false,
                "isRxReady": false,
                "costDetails": {
                  "copay": 0,
                  "formattedCopay": "",
                  "isCopayPending": false,
                  "isBilledToAccount": false,
                  "paymentCards": [],
                  "hasPaymentCard": false
                },
                "dispenseType": 0,
                "delivery": {
                  "shipmentTra
… (truncated; 18238 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (8910 chars)</summary>

- **getPatientFirstName**: Homer

## prescriptions (4)

### prescriptions 1

- **id**: FAKE-MED-KEY-001
- **name**: Duff Beer Extract 500mg

#### patientFriendlyName

- **text**: Duff Beer Extract
- **caption**: (empty)
- **captionType**: (empty)
- **sig**: Take 1 tablet by mouth as needed for relaxation
- **sigTranslationFromOrder**: (empty)
- **dateToDisplay**: 01/15/2026
- **dateDisplayKey**: (empty)
- **formattedDateNoted**: (empty)
- **startDate**: 01/15/2026
- **lastUpdateInstant**: (empty)
- **hasFutureStartDate**: false
- **prescriptionNumber**: (empty)

#### authorizingProvider

- **name**: Julius Hibbert, MD

#### orderingProvider

- **name**: Julius Hibbert, MD
- **isPatientReported**: false
- **isClinicReported**: false
- **isPendingUpdate**: false
- **pendingUpdateType**: 0
- **isAnticoagulationMed**: false
- **isFrequencyPRN**: false
- **criticalMedMessage**: (empty)
- **classList**: (none)
- **varianceComment**: (empty)
- **previousTakingDiffSig**: (empty)
- **previousTakingDiffSigInstant**: (empty)
- **previousTakingDiffSigCSN**: (empty)

#### refillDetails

- **isRefillable**: true
- **refillsRemaining**: (empty)
- **hasRefillsRemaining**: false
- **refillStatus**: 0
- **refillExpirationDate**: (empty)
- **refillWarningCode**: (empty)
- **scheduledFillDate**: (empty)
- **externalFillRequestDate**: (empty)
- **nextDispenseDate**: (empty)
- **writtenDispenseQuantity**: 30
- **writtenDispenseUnit**: (empty)
- **writtenDispenseAmount**: (empty)
- **daySupply**: 30

##### lastDispense

- **dispenseQuantity**: (empty)
- **dispenseUnit**: (empty)
- **dispenseAmount**: (empty)
- **dispenseDate**: (empty)
- **isRxReady**: false
- **dispenseType**: 0

###### costDetails

- **formattedCopay**: (empty)
- **copay**: 0
- **isCopayPending**: false

###### delivery

- **formattedShipDate**: (empty)
- **formattedAddress**: (none)
- **shipmentTrackingInfo**: (none)

##### costDetails

- **formattedCopay**: (empty)
- **copay**: 0
- **isCopayPending**: false

##### owningPharmacy

- **name**: Kwik-E-Mart Pharmacy
- **phoneNumber**: (555) 636-2700
- **formattedAddress**: 742 Evergreen Terrace, Springfield, NT 49007
- **hours**: (none)
- **isPreferred**: false
- **organizationName**: (empty)

### prescriptions 2

- **id**: FAKE-MED-KEY-002
- **name**: Donut Supplement 100mg

#### patientFriendlyName

- **text**: Donut Supplement
- **caption**: (empty)
- **captionType**: (empty)
- **sig**: Take 1 tablet by mouth daily with breakfast
- **sigTranslationFromOrder**: (empty)
- **dateToDisplay**: 01/15/2026
- **dateDisplayKey**: (empty)
- **formattedDateNoted**: (empty)
- **startDate**: 01/15/2026
- **lastUpdateInstant**: (empty)
- **hasFutureStartDate**: false
- **prescriptionNumber**: (empty)

#### authorizingProvider

- **name**: Julius Hibbert, MD

#### orderingProvider

- **name**: Julius Hibbert, MD
- **isPatientReported**: false
- **isClinicReported**: false
- **isPendingUpdate**: false
- **pendingUpdateType**: 0
- **isAnticoagulationMed**: false
- **isFrequencyPRN**: false
- **criticalMedMessage**: (empty)
- **classList**: (none)
- **varianceComment**: (empty)
- **previousTakingDiffSig**: (empty)
- **previousTakingDiffSigInstant**: (empty)
- **previousTakingDiffSigCSN**: (empty)

#### refillDetails

- **isRefillable**: true
- **refillsRemaining**: (empty)
- **hasRefillsRemaining**: false
- **refillStatus**: 0
- **refillExpirationDate**: (empty)
- **refillWarningCode**: (empty)
- **scheduledFillDate**: (empty)
- **externalFillRequestDate**: (empty)
- **nextDispenseDate**: (empty)
- **writtenDispenseQuantity**: 90
- **writtenDispenseUnit**: (empty)
- **writtenDispenseAmount**: (empty)
- **daySupply**: 90

##### lastDispense

- **dispenseQuantity**: (empty)
- **dispenseUnit**: (empty)
- **dispenseAmount**: (empty)
- **dispenseDate**: (empty)
- **isRxReady**: false
- **dispenseType**: 0

###### costDetails

- **formattedCopay**: (empty)
- **copay**: 0
- **isCopayPending**: false

###### delivery

- **formattedShipDate**: (empty)
- **formattedAddress**: (none)
- **shipmentTrackingInfo**: (none)

##### costDetails

- **formattedCopay**: (empty)
- **copay**: 0
- **isCopayPending**: false

##### owningPharmacy

- **name**: Kwik-E-Mart Pharmacy
- **phoneNumber**: (555) 636-2700
- **formattedAddress**: 742 Evergreen Terrace, Springfield, NT 49007
- **hours**: (none)
- **isPreferred**: false
- **organizationName**: (empty)

### prescriptions 3

- **id**: FAKE-MED-KEY-003
- **name**: Lisinopril 10mg

#### patientFriendlyName

- **text**: Lisinopril
- **caption**: (empty)
- **captionType**: (empty)
- **sig**: Take 1 tablet by mouth daily for blood pressure
- **sigTranslationFromOrder**: (empty)
- **dateToDisplay**: 06/01/2025
- **dateDisplayKey**: (empty)
- **formattedDateNoted**: (empty)
- **startDate**: 06/01/2025
- **lastUpdateInstant**: (empty)
- **hasFutureStartDate**: false
- **prescriptionNumber**: (empty)

#### authorizingProvider

- **name**: Julius Hibbert, MD

#### orderingProvider

- **name**: Julius Hibbert, MD
- **isPatientReported**: false
- **isClinicReported**: false
- **isPendingUpdate**: false
- **pendingUpdateType**: 0
- **isAnticoagulationMed**: false
- **isFrequencyPRN**: false
- **criticalMedMessage**: (empty)
- **classList**: (none)
- **varianceComment**: (empty)
- **previousTakingDiffSig**: (empty)
- **previousTakingDiffSigInstant**: (empty)
- **previousTakingDiffSigCSN**: (empty)

#### refillDetails

- **isRefillable**: true
- **refillsRemaining**: (empty)
- **hasRefillsRemaining**: false
- **refillStatus**: 0
- **refillExpirationDate**: (empty)
- **refillWarningCode**: (empty)
- **scheduledFillDate**: (empty)
- **externalFillRequestDate**: (empty)
- **nextDispenseDate**: (empty)
- **writtenDispenseQuantity**: 30
- **writtenDispenseUnit**: (empty)
- **writtenDispenseAmount**: (empty)
- **daySupply**: 30

##### lastDispense

- **dispenseQuantity**: (empty)
- **dispenseUnit**: (empty)
- **dispenseAmount**: (empty)
- **dispenseDate**: (empty)
- **isRxReady**: false
- **dispenseType**: 0

###### costDetails

- **formattedCopay**: (empty)
- **copay**: 0
- **isCopayPending**: false

###### delivery

- **formattedShipDate**: (empty)
- **formattedAddress**: (none)
- **shipmentTrackingInfo**: (none)

##### costDetails

- **formattedCopay**: (empty)
- **copay**: 0
- **isCopayPending**: false

##### owningPharmacy

- **name**: Kwik-E-Mart Pharmacy
- **phoneNumber**: (555) 636-2700
- **formattedAddress**: 742 Evergreen Terrace, Springfield, NT 49007
- **hours**: (none)
- **isPreferred**: false
- **organizationName**: (empty)

### prescriptions 4

- **id**: FAKE-MED-KEY-004
- **name**: Atorvastatin 20mg

#### patientFriendlyName

- **text**: Atorvastatin
- **caption**: (empty)
- **captionType**: (empty)
- **sig**: Take 1 tablet by mouth at bedtime for cholesterol
- **sigTranslationFromOrder**: (empty)
- **dateToDisplay**: 06/01/2025
- **dateDisplayKey**: (empty)
- **formattedDateNoted**: (empty)
- **startDate**: 06/01/2025
- **lastUpdateInstant**: (empty)
- **hasFutureStartDate**: false
- **prescriptionNumber**: (empty)

#### authorizingProvider

- **name**: Julius Hibbert, MD

#### orderingProvider

- **name**: Julius Hibbert, MD
- **isPatientReported**: false
- **isClinicReported**: false
- **isPendingUpdate**: false
- **pendingUpdateType**: 0
- **isAnticoagulationMed**: false
- **isFrequencyPRN**: false
- **criticalMedMessage**: (empty)
- **classList**: (none)
- **varianceComment**: (empty)
- **previousTakingDiffSig**: (empty)
- **previousTakingDiffSigInstant**: (empty)
- **previousTakingDiffSigCSN**: (empty)

#### refillDetails

- **isRefillable**: true
- **refillsRemaining**: (empty)
- **hasRefillsRemaining**: false
- **refillStatus**: 0
- **refillExpirationDate**: (empty)
- **refillWarningCode**: (empty)
- **scheduledFillDate**: (empty)
- **externalFillRequestDate**: (empty)
- **nextDispenseDate**: (empty)
- **writtenDispenseQuantity**: 30
- **writtenDispenseUnit**: (empty)
- **writtenDispenseAmount**: (empty)
- **daySupply**: 30

##### lastDispense

- **dispenseQuantity**: (empty)
- **dispenseUnit**: (empty)
- **dispenseAmount**: (empty)
- **dispenseDate**: (empty)
- **isRxReady**: false
- **dispenseType**: 0

###### costDetails

- **formattedCopay**: (empty)
- **copay**: 0
- **isCopayPending**: false

###### delivery

- **formattedShipDate**: (empty)
- **formattedAddress**: (none)
- **shipmentTrackingInfo**: (none)

##### costDetails

- **formattedCopay**: (empty)
- **copay**: 0
- **isCopayPending**: false

##### owningPharmacy

- **name**: Kwik-E-Mart Pharmacy
- **phoneNumber**: (555) 636-2700
- **formattedAddress**: 742 Evergreen Terrace, Springfield, NT 49007
- **hours**: (none)
- **isPreferred**: false
- **organizationName**: (empty)

## prescriptionLists (1)

| organizationName | numRefillsDueSoon | previousTakingValuesDate | pickups | deliveries | inProgressWorkRequests |
| - | - | - | - | - | - |
| (empty) | 0 | (empty) | | | |

</details>

<details>
<summary><code>mode: concise</code> (1100 chars)</summary>

## prescriptions (4)

| id | name | patientFriendlyName | sig | dateToDisplay | dateDisplayKey | authorizingProvider | isPatientReported | isRefillable | refillsRemaining | hasRefillsRemaining | owningPharmacy |
| - | - | - | - | - | - | - | - | - | - | - | - |
| FAKE-MED-KEY-001 | Duff Beer Extract 500mg | Duff Beer Extract | Take 1 tablet by mouth as needed for relaxation | 01/15/2026 | (empty) | Julius Hibbert, MD | false | true | (empty) | false | Kwik-E-Mart Pharmacy |
| FAKE-MED-KEY-002 | Donut Supplement 100mg | Donut Supplement | Take 1 tablet by mouth daily with breakfast | 01/15/2026 | (empty) | Julius Hibbert, MD | false | true | (empty) | false | Kwik-E-Mart Pharmacy |
| FAKE-MED-KEY-003 | Lisinopril 10mg | Lisinopril | Take 1 tablet by mouth daily for blood pressure | 06/01/2025 | (empty) | Julius Hibbert, MD | false | true | (empty) | false | Kwik-E-Mart Pharmacy |
| FAKE-MED-KEY-004 | Atorvastatin 20mg | Atorvastatin | Take 1 tablet by mouth at bedtime for cholesterol | 06/01/2025 | (empty) | Julius Hibbert, MD | false | true | (empty) | false | Kwik-E-Mart Pharmacy |

</details>

<details>
<summary><code>mode: json</code> (6894 chars)</summary>

```json
{
  "getPatientFirstName": "Homer",
  "prescriptions": [
    {
      "id": "FAKE-MED-KEY-001",
      "name": "Duff Beer Extract 500mg",
      "patientFriendlyName": {
        "text": "Duff Beer Extract",
        "caption": "",
        "captionType": ""
      },
      "sig": "Take 1 tablet by mouth as needed for relaxation",
      "sigTranslationFromOrder": "",
      "dateToDisplay": "01/15/2026",
      "dateDisplayKey": "",
      "formattedDateNoted": "",
      "startDate": "01/15/2026",
      "lastUpdateInstant": "",
      "hasFutureStartDate": false,
      "prescriptionNumber": "",
      "authorizingProvider": {
        "name": "Julius Hibbert, MD"
      },
      "orderingProvider": {
        "name": "Julius Hibbert, MD"
      },
      "isPatientReported": false,
      "isClinicReported": false,
      "isPendingUpdate": false,
      "pendingUpdateType": 0,
      "isAnticoagulationMed": false,
      "isFrequencyPRN": false,
      "criticalMedMessage": "",
      "classList": [],
      "varianceComment": "",
      "previousTakingDiffSig": "",
      "previousTakingDiffSigInstant": "",
      "previousTakingDiffSigCSN": "",
      "refillDetails": {
        "isRefillable": true,
        "refillsRemaining": "",
        "hasRefillsRemaining": false,
        "refillStatus": 0,
        "refillExpirationDate": "",
        "refillWarningCode": "",
        "scheduledFillDate": "",
        "externalFillRequestDate": "",
        "nextDispenseDate": "",
        "writtenDispenseQuantity": "30",
        "writtenDispenseUnit": "",
        "writtenDispenseAmount": "",
        "daySupply": "30",
        "lastDispense": {
          "dispenseQuantity": "",
          "dispenseUnit": "",
          "dispenseAmount": "",
          "dispenseDate": "",
          "isRxReady": false,
          "dispenseType": 0,
          "costDetails": {
            "formattedCopay": "",
            "copay": 0,
            "isCopayPending": false
          },
          "delivery": {
            "formattedShipDate": "",
            "formattedAddress": [],
            "shipmentTrackingInfo": []
          }
        },
        "costDetails": {
          "formattedCopay": "",
          "copay": 0,
          "isCopayPending": false
        },
        "owningPharmacy": {
          "name": "Kwik-E-Mart Pharmacy",
          "phoneNumber": "(555) 636-2700",
          "formattedAddress": [
            "742 Evergreen Terrace",
            "Springfield, NT 49007"
          ],
          "hours": [],
          "isPreferred": false
        }
      },
      "organizationName": ""
    },
    {
      "id": "FAKE-MED-KEY-002",
      "name": "Donut Supplement 100mg",
      "patientFriendlyName": {
        "text": "Donut Supplement",
        "caption": "",
        "captionType": ""
      },
      "sig": "Take 1 tablet by mouth daily with breakfast",
      "sigTranslationFromOrder": "",
      "dateToDisplay": "01/15/2026",
      "dateDisplayKey": "",
      "formattedDateNoted": "",
      "startDate": "01/15/2026",
      "lastUpdateInstant": "",
      "hasFutureStartDate": false,
      "prescriptionNumber": "",
      "authorizingProvider": {
        "name": "Julius Hibbert, MD"
      },
      "orderingProvider": {
        "name": "Julius Hibbert, MD"
      },
      "isPatientReported": false,
      "isClinicReported": false,
      "isPendingUpdate": false,
      "pendingUpdateType": 0,
      "isAnticoagulationMed": false,
      "isFrequencyPRN": false,
      "criticalMedMessage": "",
      "classList": [],
      "varianceComment": "",
      "previousTakingDiffSig": "",
      "previousTakingDiffSigInstant": "",
      "previousTakingDiffSigCSN": "",
      "refillDetails": {
        "isRefillable": true,
        "refillsRemaining": "",
        "hasRefillsRemaining": false,
        "refillStatus": 0,
        "refillExpirationDate": "",
        "refillWarningCode": "",
        "scheduledFillDate": "",
        "externalFillRequestDate": "",
        "nextDispenseDate": "",
        "writtenDispenseQuantity": "90",
        "writtenDispenseUnit": "",
        "writtenDispenseAmount": "",
        "daySupply": "90",
        "lastDispense": {
          "dispenseQuantity": "",
          "dispenseUnit": "",
          "dispenseAmount": "",
          "dispenseDate": "",
          "isRxReady": false,
          "dispenseType": 0,
          "costDetails": {
            "formattedCopay": "",
            "copay": 0,
            "isCopayPending": false
          },
          "delivery": {
            "formattedShipDate": "",
            "formattedAddress": [],
            "shipmentTrackingInfo": []
          }
        },
        "costDetails": {
          "formattedCopay": "",
          "copay": 0,
          "isCopayPending": false
        },
        "owningPharmacy": {
          "name": "Kwik-E-Mart Pharmacy",
          "phoneNumber": "(555) 636-2700",
          "formattedAddress": [
            "742 Evergreen Terrace",
            "Springfield, NT 49007"
          ],
          "hours": [],
          "isPreferred": false
        }
      },
      "organizationName": ""
    },
    {
      "id": "FAKE-MED-KEY-003",
      "name": "Lisinopril 10mg",
      "patientFriendlyName": {
        "text": "Lisinopril",
        "caption": "",
        "captionType": ""
      },
      "sig": "Take 1 tablet by mouth daily for blood pressure",
      "sigTranslationFromOrder": "",
      "dateToDisplay": "06/01/2025",
      "dateDisplayKey": "",
      "formattedDateNoted": "",
      "startDate": "06/01/2025",
      "lastUpdateInstant": "",
      "hasFutureStartDate": false,
      "prescriptionNumber": "",
      "authorizingProvider": {
        "name": "Julius Hibbert, MD"
      },
      "orderingProvider": {
        "name": "Julius Hibbert, MD"
      },
      "isPatientReported": false,
      "isClinicReported": false,
      "isPendingUpdate": false,
      "pendingUpdateType": 0,
      "isAnticoagulationMed": false,
      "isFrequencyPRN": false,
      "criticalMedMessage": "",
      "classList": [],
      "varianceComment": "",
      "previousTakingDiffSig": "",
      "previousTakingDiffSigInstant": "",
      "previousTakingDiffSigCSN": "",
      "refillDetails": {
        "isRefillable": true,
        "refillsRemaining": "",
        "hasRefillsRemaining": false,
        "refillStatus": 0,
        "refillExpirationDate": "",
        "refillWarningCode": "",
        "scheduledFillDate": "",
        "externalFillRequestDate": "",
        "nextDispenseDate": "",
        "writtenDispenseQuantity": "30",
        "writtenDispenseUnit": "",
        "writtenDispenseAmount": "",
        "daySupply": "30",
        "lastDispense": {
          "dispenseQuantity": "",
          "dispenseUnit": "",
          "dispenseAmount": "",
          "dispenseDate": "",
          "isRxReady": false,
          "dispenseType": 0,
          "costDetails": {
            "formattedCopay": "",
            "copay": 0,
            "isCopayPending": false
          },
          "delivery": {
            "formattedShipDate": "",
            "formattedAddress": [],
            "shipmentTrackingInfo": []
          }
        },
        "costDetails": {
          "formattedCopay": "",
          "copay": 0,
          "isCopayPending": false
        },
        "owningPharmacy": {
          "name": "Kwik-E-Mart Pharmacy",
          "phoneNumber": "(555) 636-2700",
          "formattedAddress": [
            "742 Evergreen Terrace",
            "Springfield, NT 49007"
          ],
          "hours": [],
          "isPreferred": false
        }
      },
      "organizationName": ""
    },
    {
      "id": "FAKE-MED-KEY-004",
      "name": "Atorvastatin 20mg",
      "patientFriendlyName": {
        "text": "Atorvastatin",
        "caption": "",
        "captionType": ""
      },
      "sig": "Take 1 tablet by mouth at bedtime for cholesterol",
      "sigTranslationFromOrder": "",
      "dateToDisplay": "06/01/2025",
      "dateDisplayKey": "",
      "formattedDateNoted": "",
      "startDate": "06/01/2025",
      "lastUpdateInstant": "",
      "hasFutureStartDate": false,
      "prescriptionNumber": "",
      "authorizingProvider": {
        "name": "Julius Hibbert, MD"
      },
      "orderingProvider": {
        "name": "Julius Hibbert, MD"
      },
      "isPatientReported": false,
      "isClinicReported": false,
      "isPendingUpdate": false,
      "pendingUpdateType": 0,
      "isAnticoagulationMed": false,
      "isFrequencyPRN": false,
      "criticalMedMessage": "",
      "classList": [],
      "varianceComment": "",
      "previousTakingDiffSig": "",
      "previousTakingDiffSigInstant": "",
      "previousTakingDiffSigCSN": "",
      "refillDetails": {
        "isRefillable": true,
        "refillsRemaining": "",
        "hasRefillsRemaining": false,
        "refillStatus": 0,
        "refillExpirationDate": "",
        "refillWarningCode": "",
        "scheduledFillDate": "",
        "externalFillRequestDate": "",
        "nextDispenseDate": "",
        "writtenDispenseQuantity": "30",
        "writtenDispenseUnit": "",
        "writtenDispenseAmount": "",
        "daySupply": "30",
        "lastDispense": {
          "dispenseQuantity": "",
          "dispenseUnit": "",
          "dispenseAmount": "",
          "dispenseDate": "",
          "isRxReady": false,
          "dispenseType": 0,
          "costDetails": {
            "formattedCopay": "",
            "copay": 0,
            "isCopayPending": false
          },
          "delivery": {
            "formattedShipDate": "",
            "formattedAddress": [],
            "shipmentTrackingInfo": []
          }
        },
        "costDetails": {
          "formattedCopay": "",
          "copay": 0,
          "isCopayPending": false
        },
        "owningPharmacy": {
          "name": "Kwik-E-Mart Pharmacy",
          "phoneNumber": "(555) 636-2700",
          "formattedAddress": [
            "742 Evergreen Terrace",
            "Springfield, NT 49007"
          ],
          "hours": [],
          "isPreferred": false
        }
      },
      "organizationName": ""
    }
  ],
  "prescriptionLists": [
    {
      "organizationName": "",
      "numRefillsDueSoon": 0,
      "previousTakingValuesDate": "",
      "pickups": [],
      "deliveries": [],
      "inProgressWorkRequests": []
    }
  ]
}
```

</details>

---

### `get_allergies`

Known allergies with reaction and severity.

<details>
<summary><code>mode: raw</code> (495 chars)</summary>

```json
{
  "dataList": [
    {
      "allergyItem": {
        "name": "Vegetables",
        "id": "ALLERGY-001",
        "formattedDateNoted": "03/15/1990",
        "type": "Food",
        "reaction": "Hives",
        "severity": "Severe"
      }
    },
    {
      "allergyItem": {
        "name": "Exercise",
        "id": "ALLERGY-002",
        "formattedDateNoted": "01/01/1985",
        "type": "Other",
        "reaction": "Shortness of breath",
        "severity": "Moderate"
      }
    }
  ],
  "dateOfBirth": "",
  "hasUpdateSecurity": false,
  "hasStandAloneUpdateSecurity": false,
  "showDxrRefreshBanner": false,
  "showDxrBannerAction": false,
  "preTextStringKey": "",
  "allergiesStatus": 0
}
```

</details>

<details>
<summary><code>mode: standard</code> (442 chars)</summary>

## dataList (2)

### dataList 1

#### allergyItem

- **name**: Vegetables
- **id**: ALLERGY-001
- **formattedDateNoted**: 03/15/1990
- **type**: Food
- **reaction**: Hives
- **severity**: Severe

### dataList 2

#### allergyItem

- **name**: Exercise
- **id**: ALLERGY-002
- **formattedDateNoted**: 01/01/1985
- **type**: Other
- **reaction**: Shortness of breath
- **severity**: Moderate

- **allergiesStatus**: 0
- **dateOfBirth**: (empty)

</details>

<details>
<summary><code>mode: concise</code> (415 chars)</summary>

## dataList (2)

### dataList 1

#### allergyItem

- **name**: Vegetables
- **id**: ALLERGY-001
- **formattedDateNoted**: 03/15/1990
- **type**: Food
- **reaction**: Hives
- **severity**: Severe

### dataList 2

#### allergyItem

- **name**: Exercise
- **id**: ALLERGY-002
- **formattedDateNoted**: 01/01/1985
- **type**: Other
- **reaction**: Shortness of breath
- **severity**: Moderate

- **allergiesStatus**: 0

</details>

<details>
<summary><code>mode: json</code> (354 chars)</summary>

```json
{
  "dataList": [
    {
      "allergyItem": {
        "name": "Vegetables",
        "id": "ALLERGY-001",
        "formattedDateNoted": "03/15/1990",
        "type": "Food",
        "reaction": "Hives",
        "severity": "Severe"
      }
    },
    {
      "allergyItem": {
        "name": "Exercise",
        "id": "ALLERGY-002",
        "formattedDateNoted": "01/01/1985",
        "type": "Other",
        "reaction": "Shortness of breath",
        "severity": "Moderate"
      }
    }
  ],
  "allergiesStatus": 0,
  "dateOfBirth": ""
}
```

</details>

---

### `get_health_issues`

Active health issues / problem list.

<details>
<summary><code>mode: raw</code> (1927 chars)</summary>

```json
{
  "dataList": [
    {
      "healthIssueItem": {
        "name": "Obesity",
        "id": "HI-001",
        "formattedDateNoted": "01/15/2000",
        "action": 0,
        "isReadOnly": false
      },
      "localItem": {
        "name": "",
        "id": "",
        "formattedDateNoted": "",
        "action": 0,
        "isReadOnly": false
      },
      "externalItems": [],
      "externalOrgs": [],
      "contentLinkURL": "",
      "contentLinkPath": "",
      "target": "",
      "hasLocalInstance": false
    },
    {
      "healthIssueItem": {
        "name": "High blood pressure",
        "id": "HI-002",
        "formattedDateNoted": "03/20/2010",
        "action": 0,
        "isReadOnly": false
      },
      "localItem": {
        "name": "",
        "id": "",
        "formattedDateNoted": "",
        "action": 0,
        "isReadOnly": false
      },
      "externalItems": [],
      "externalOrgs": [],
      "contentLinkURL": "",
      "contentLinkPath": "",
      "target": "",
      "hasLocalInstance": false
    },
    {
      "healthIssueItem": {
        "name": "High cholesterol",
        "id": "HI-003",
        "formattedDateNoted": "03/20/2010",
        "action": 0,
        "isReadOnly": false
      },
      "localItem": {
        "name": "",
        "id": "",
        "formattedDateNoted": "",
        "action": 0,
        "isReadOnly": false
      },
      "externalItems": [],
      "externalOrgs": [],
      "contentLinkURL": "",
      "contentLinkPath": "",
      "target": "",
      "hasLocalInstance": false
    },
    {
      "healthIssueItem": {
        "name": "Chronic radiation exposure (nuclear plant, Sector 7-G)",
        "id": "HI-004",
        "formattedDateNoted": "08/01/1990",
        "action": 0,
        "isReadOnly": false
      },
      "localItem": {
        "name": "",
        "id": "",
        "formattedDateNoted": "",
        "action": 0,
        "isReadOnly": false
      },
      "externalItems": [],
      "externalOrgs": [],
      "contentLinkURL": "",
      "contentLinkPath": "",
      "target": "",
      "hasLocalInstance": false
    },
    {
      "healthIssueItem": {
        "name": "Foreign body in brain (crayon, lodged since childhood)",
        "id": "HI-005",
        "formattedDateNoted": "05/09/1972",
        "action": 0,
        "isReadOnly": false
      },
      "localItem": {
        "name": "",
        "id": "",
        "formattedDateNoted": "",
        "action": 0,
        "isReadOnly": false
      },
      "externalItems": [],
      "externalOrgs": [],
      "contentLinkURL": "",
      "contentLinkPath": "",
      "target": "",
      "hasLocalInstance": false
    }
  ],
  "hasUpdateSecurity": false,
  "hasStandAloneUpdateSecurity": false,
  "alwaysShowSearchMore": false,
  "showDxrRefreshBanner": false,
  "showDxrBannerAction": false,
  "preTextStringKey": "",
  "dateOfBirth": "",
  "healthIssuesUrl": ""
}
```

</details>

<details>
<summary><code>mode: standard</code> (1241 chars)</summary>

## dataList (5)

### dataList 1

#### healthIssueItem

- **name**: Obesity
- **formattedDateNoted**: 01/15/2000
- **id**: HI-001
- **isReadOnly**: false
- **externalItems**: (none)
- **externalOrgs**: (none)
- **hasLocalInstance**: false

### dataList 2

#### healthIssueItem

- **name**: High blood pressure
- **formattedDateNoted**: 03/20/2010
- **id**: HI-002
- **isReadOnly**: false
- **externalItems**: (none)
- **externalOrgs**: (none)
- **hasLocalInstance**: false

### dataList 3

#### healthIssueItem

- **name**: High cholesterol
- **formattedDateNoted**: 03/20/2010
- **id**: HI-003
- **isReadOnly**: false
- **externalItems**: (none)
- **externalOrgs**: (none)
- **hasLocalInstance**: false

### dataList 4

#### healthIssueItem

- **name**: Chronic radiation exposure (nuclear plant, Sector 7-G)
- **formattedDateNoted**: 08/01/1990
- **id**: HI-004
- **isReadOnly**: false
- **externalItems**: (none)
- **externalOrgs**: (none)
- **hasLocalInstance**: false

### dataList 5

#### healthIssueItem

- **name**: Foreign body in brain (crayon, lodged since childhood)
- **formattedDateNoted**: 05/09/1972
- **id**: HI-005
- **isReadOnly**: false
- **externalItems**: (none)
- **externalOrgs**: (none)
- **hasLocalInstance**: false

</details>

<details>
<summary><code>mode: concise</code> (297 chars)</summary>

## dataList (5)

| name | formattedDateNoted |
| - | - |
| Obesity | 01/15/2000 |
| High blood pressure | 03/20/2010 |
| High cholesterol | 03/20/2010 |
| Chronic radiation exposure (nuclear plant, Sector 7-G) | 08/01/1990 |
| Foreign body in brain (crayon, lodged since childhood) | 05/09/1972 |

</details>

<details>
<summary><code>mode: json</code> (969 chars)</summary>

```json
{
  "dataList": [
    {
      "healthIssueItem": {
        "name": "Obesity",
        "formattedDateNoted": "01/15/2000",
        "id": "HI-001",
        "isReadOnly": false
      },
      "externalItems": [],
      "externalOrgs": [],
      "hasLocalInstance": false
    },
    {
      "healthIssueItem": {
        "name": "High blood pressure",
        "formattedDateNoted": "03/20/2010",
        "id": "HI-002",
        "isReadOnly": false
      },
      "externalItems": [],
      "externalOrgs": [],
      "hasLocalInstance": false
    },
    {
      "healthIssueItem": {
        "name": "High cholesterol",
        "formattedDateNoted": "03/20/2010",
        "id": "HI-003",
        "isReadOnly": false
      },
      "externalItems": [],
      "externalOrgs": [],
      "hasLocalInstance": false
    },
    {
      "healthIssueItem": {
        "name": "Chronic radiation exposure (nuclear plant, Sector 7-G)",
        "formattedDateNoted": "08/01/1990",
        "id": "HI-004",
        "isReadOnly": false
      },
      "externalItems": [],
      "externalOrgs": [],
      "hasLocalInstance": false
    },
    {
      "healthIssueItem": {
        "name": "Foreign body in brain (crayon, lodged since childhood)",
        "formattedDateNoted": "05/09/1972",
        "id": "HI-005",
        "isReadOnly": false
      },
      "externalItems": [],
      "externalOrgs": [],
      "hasLocalInstance": false
    }
  ]
}
```

</details>

---

### `get_vitals`

Vitals and tracked flowsheet readings (weight, blood pressure, heart rate, glucose, etc.).

<details>
<summary><code>mode: raw</code> (7082 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/track-my-health/GetFlowsheetReadings",
      "method": "POST",
      "requestBody": {
        "episodeId": "EP-VITALS",
        "endInstantIso": "2025-01-20T08:15:00",
        "numReadings": 1000
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "flowsheet": {
          "episodeId": "EP-VITALS",
          "templateId": "EP-VITALS",
          "name": "Vitals Trending",
          "entryType": "",
          "entryMode": "",
          "status": "",
          "startDateIso": "2025-01-20",
          "endDateIso": "",
          "instructions": "",
          "hasMoreData": false,
          "hasEpisodeData": false,
          "rowGroups": [
            {
              "id": "-1",
              "name": "",
              "rowIds": [
                "row-bp",
                "row-hr",
                "row-wt",
                "row-ht"
              ]
            }
          ],
          "rows": [
            {
              "id": "row-bp",
              "name": "Blood Pressure",
              "rowType": "1",
              "valueType": "4",
              "decimalPlaces": 0,
              "unitsDisplayName": "mmHg"
            },
            {
              "id": "row-hr",
              "name": "Pulse",
              "rowType": "1",
              "valueType": "1",
              "decimalPlaces": 0
            },
            {
              "id": "row-wt",
              "name": "Weight",
              "rowType": "1",
              "valueType": "5",
              "decimalPlaces": 0,
              "units": "6",
              "unitsDisplayName": "lbs"
            },
            {
              "id": "row-ht",
              "name": "Height",
              "rowType": "1",
              "valueType": "6",
              "decimalPlaces": 0,
              "units": "7",
              "unitsDisplayName": "ft"
            }
          ],
          "readings": [
            {
              "id": "rd-bp-3",
              "fsdId": "fsd-3",
              "rowId": "row-bp",
              "valueType": "4",
              "entryType": "clinical",
              "instantTakenIso": "2025-01-20T08:15:00",
              "isAbnormal": false,
              "documentationSource": "34002",
              "stringValue": "142/92",
              "dataType": "32105",
              "line": 0,
              "decimalPlaces": 0,
              "timeZone": "America/New_York",
              "sourceRowId": ""
            }
          ]
        },
        "userSettings": {
          "isAdmitted": false,
          "isH2GSession": false,
          "isMOContext": false,
          "isDataTileContext": false,
          "isProxyContext": false,
          "myChartPatientId": "",
          "myChartPatientName": "",
          "myChartUserId": "",
          "myChartUserName": "",
          "devicePlatform": "",
          "healthConnectAvailable": "",
          "moVersionSupportsBluetooth": false
        }
      }
    },
    {
      "path": "/api/track-my-health/GetFlowsheetReadings",
      "method": "POST",
      "requestBody": {
        "episodeId": "EP-VITALS",
        "endInstantIso": "2026-02-02T23:59:59",
        "numReadings": 1000
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "flowsheet": {
          "episodeId": "EP-VITALS",
          "templateId": "EP-VITALS",
          "name": "Vitals Trending",
          "entryType": "",
          "entryMode": "",
          "status": "",
          "startDateIso": "2025-01-20",
          "endDateIso": "",
          "instructions": "",
          "hasMoreData": false,
          "hasEpisodeData": false,
          "rowGroups": [
            {
              "id": "-1",
              "name": "",
              "rowIds": [
                "row-bp",
                "row-hr",
                "row-wt",
                "row-ht"
              ]
            }
          ],
          "rows": [
            {
              "id": "row-bp",
              "name": "Blood Pressure",
              "rowType": "1",
              "valueType": "4",
              "decimalPlaces": 0,
              "unitsDisplayName": "mmHg"
            },
            {
              "id": "row-hr",
              "name": "Pulse",
              "rowType": "1",
              "valueType": "1",
              "decimalPlaces": 0
            },
            {
              "id": "row-wt",
              "name": "Weight",
              "rowType": "1",
              "valueType": "5",
              "decimalPlaces": 0,
              "units": "6",
              "unitsDisplayName": "lbs"
            },
            {
              "id": "row-ht",
              "name": "Height",
              "rowType": "1",
              "valueType": "6",
              "decimalPlaces": 0,
              "units": "7",
              "unitsDisplayName": "ft"
            }
          ],
          "readings": [
            {
              "id": "rd-bp-1",
              "fsdId": "fsd-1",
              "rowId": "row-bp",
              "valueType": "4",
              "entryType": "clinical",
              "instantTakenIso": "2026-01-10T09:00:00",
              "isAbnormal": true,
              "documentationSource": "34000",
              "stringValue": "145/95",
              "dataType": "32105",
              "line": 0,
              "decimalPlaces": 0,
              "timeZone": "America/New_York",
              "sourceRowId": ""
            },
            {
              "id": "rd-hr-1",
              "fsdId": "fsd-1",
              "rowId": "row-hr",
              "valueType": "1",
              "entryType": "clinical",
              "instantTakenIso": "2026-01-10T09:00:00",
              "isAbnormal": false,
              "documentationSource": "34000",
              "stringValue": "",
              "dataType": "32005",
              "line": 0,
              "decimalPlaces": 0,
              "timeZone": "America/New_York",
              "sourceRowId": "",
              "numericValue": 88
            },
            {
              "id": "rd-wt-1",
              "fsdId": "fsd-1",
              "rowId": "row-wt",
              "valueType": "5",
              "entryType": "clinical",
              "instantTakenIso": "2026-01-10T09:00:00",
              "isAbnormal": false,
              "documentationSource": "34000",
              "stringValue": "",
              "dataType": "32001",
              "line": 0,
              "decimalPlaces": 0,
              "timeZone": "America/New_York",
              "sourceRowId": "",
              "numericValue": 4160,
              "units": "6"
            },
            {
              "id": "rd-ht-1",
              "fsdId": "fsd-1",
              "rowId": "row-ht",
              "valueType": "6",
              "entryType": "clinical",
              "instantTakenIso": "2026-01-10T09:00:00",
              "isAbnormal": false,
              "documentationSource": "34000",
              "stringValue": "",
              "dataType": "32000",
              "line": 0,
              "decimalPlaces": 0,
              "timeZone": "America/New_York",
              "sourceRowId": "",
              "numericValue": 72,
              "units": "7"
            },
            {
              "id": "rd-bp-2",
              "fsdId": "fsd-2",
              "rowId": "row-bp",
              "valueType": "4",
              "entryType": "clinical",
              "instantTakenIso": "2025-07-15T10:30:00",
              "isAbnormal": true,
              "documentationSource": "34002",
              "stringValue": "150/98",
              "dataType": "32105",
              "line": 0,
              "decimalPlaces": 0,
              "timeZone": "America/New_York",
              "sourceRowId": ""
            },
            {
              "id": "rd-bp-3",
              "fsdId": "fsd-3",
              "rowId": "row-bp",
              "valueType": "4",
              "entryType": "clinical",
              "instantTakenIso": "2025-01-20T08:15:00",
              "isAbnormal": false,
              "documentationSource": "34002",
              "stringValue": "142/92",
              "dataType": "32105",
              "line": 0,
              "decimalPlaces": 0,
              "timeZone": "America/New_York",
              "sourceRowId": ""
            }
          ]
        },
        "userSettings": {
          "isAdmitted": false,
          "isH2GSession": false,
          "isMOContext": false,
          "isDataTileContext": false,
          "isProxyContext": false,
          "myChartPatientId": "",
          "myChartPatientName": "",
          "myChartUserId": "",
          "myChartUserName": "",
          "devicePlatform": "",
          "healthConnectAvailable": "",
          "moVersionSupportsBluetooth": false
        }
      }
    },
    {
      "path": "/api/track-my-health/GetFlowsheets",
      "method": "POST",
      "requestBody": {
        "organizationId": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "flowsheets": [
          {
            "episodeId": "EP-VITALS",
            "templateId": "EP-VITALS",
            "name": "Vitals Trending",
            "entryType": "1",
            "entryMode": "1",
            "status": "1",
            "startDateIso": "2025-01-20",
            "endDateIso": "",
            "instructions": "",
            "hasMoreData": false,
            "hasEpisodeData": false,
            "rowGroups": [
              {
                "id": "-1",
                "name": "",
                "rowIds": [
                  "row-bp",
                  "row-hr",
                  "row-wt",
                  "row-ht"
                ]
              }
            ],
            "rows": [
              {
                "id": "row-bp",
                "name": "Blood Pressure",
                "rowType": "1",
                "valueType": "4",
                "decimalPlaces": 0,
                "unitsDisplayName": "mmHg"
              },
              {
                "id": "row-hr",
                "name": "Pulse",
                "rowType": "1",
                "valueType": "1",
                "decimalPlaces": 0
              },
              {
                "id": "row-wt",
                "name": "Weight",
                "rowType": "1",
                "valueType": "5",
                "decimalPlaces": 0,
                "units": "6",
                "unitsDisplayName": "lbs"
              },
              {
                "id": "row-ht",
                "name": "Height",
                "rowType": "1",
                "valueType": "6",
                "decimalPlaces": 0,
                "units": "7",
                "unitsDisplayName": "ft"
              }
            ],
            "readings": []
          }
        ],
        "userSettings": {
          "isAdmitted": false,
          "isH2GSession": false,
          "isMOContext": false,
          "isDataTileContext": false,
          "isProxyContext": false,
          "myChartPatientId": "",
          "myChartPatientName": "",
          "myChartUserId": "",
          "myChartUserName": "",
          "devicePlatform": "",
          "healthConnectAvailable": "",
          "moVersionSupportsBluetooth": false
        }
      }
    },
    {
      "path": "/app/track-my-health",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\" dir=\"ltr\">\n<head>\n  <title>MyChart</title>\n  <meta http-equiv=\"content-type\" content=\"text/html; charset=utf-8\" />\n</head>\n<body>\n  <div class='hidden' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts
… (truncated; 525 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (1349 chars)</summary>

## flowsheets (1)

### flowsheets 1

- **name**: Vitals Trending
- **status**: 1
- **startDateIso**: 2025-01-20
- **endDateIso**: (empty)
- **instructions**: (empty)

#### rows (4)

| id | name | unitsDisplayName | rowType | valueType | decimalPlaces |
| - | - | - | - | - | - |
| row-bp | Blood Pressure | mmHg | 1 | 4 | 0 |
| row-hr | Pulse | (none) | 1 | 1 | 0 |
| row-wt | Weight | lbs | 1 | 5 | 0 |
| row-ht | Height | ft | 1 | 6 | 0 |

#### rowGroups (1)

| id | name | rowIds |
| - | - | - |
| -1 | (empty) | row-bp, row-hr, row-wt, row-ht |

#### readings (6)

| rowId | instantTakenIso | timeZone | stringValue | numericValue | value | isAbnormal | entryType | documentationSource |
| - | - | - | - | - | - | - | - | - |
| row-bp | 2026-01-10T09:00:00 | America/New_York | 145/95 | (none) | 145/95 | true | clinical | 34000 |
| row-hr | 2026-01-10T09:00:00 | America/New_York | (empty) | 88 | 88 | false | clinical | 34000 |
| row-wt | 2026-01-10T09:00:00 | America/New_York | (empty) | 4160 | 260 | false | clinical | 34000 |
| row-ht | 2026-01-10T09:00:00 | America/New_York | (empty) | 72 | 6' 0" | false | clinical | 34000 |
| row-bp | 2025-07-15T10:30:00 | America/New_York | 150/98 | (none) | 150/98 | true | clinical | 34002 |
| row-bp | 2025-01-20T08:15:00 | America/New_York | 142/92 | (none) | 142/92 | false | clinical | 34002 |

</details>

<details>
<summary><code>mode: concise</code> (1084 chars)</summary>

## flowsheets (1)

### flowsheets 1

- **name**: Vitals Trending

#### rows (4)

##### rows 1

- **name**: Blood Pressure
- **unitsDisplayName**: mmHg
- **readingCount**: 3

###### latestReading

- **instantTakenIso**: 2026-01-10T09:00:00
- **value**: 145/95
- **isAbnormal**: true

###### abnormalReadings (2)

| instantTakenIso | value |
| - | - |
| 2025-07-15T10:30:00 | 150/98 |
| 2026-01-10T09:00:00 | 145/95 |

##### rows 2

- **name**: Pulse
- **unitsDisplayName**: (none)
- **readingCount**: 1

###### latestReading

- **instantTakenIso**: 2026-01-10T09:00:00
- **value**: 88
- **isAbnormal**: false
- **abnormalReadings**: (none)

##### rows 3

- **name**: Weight
- **unitsDisplayName**: lbs
- **readingCount**: 1

###### latestReading

- **instantTakenIso**: 2026-01-10T09:00:00
- **value**: 260
- **isAbnormal**: false
- **abnormalReadings**: (none)

##### rows 4

- **name**: Height
- **unitsDisplayName**: ft
- **readingCount**: 1

###### latestReading

- **instantTakenIso**: 2026-01-10T09:00:00
- **value**: 6' 0"
- **isAbnormal**: false
- **abnormalReadings**: (none)

</details>

<details>
<summary><code>mode: json</code> (1944 chars)</summary>

```json
{
  "flowsheets": [
    {
      "name": "Vitals Trending",
      "status": "1",
      "startDateIso": "2025-01-20",
      "endDateIso": "",
      "instructions": "",
      "rows": [
        {
          "id": "row-bp",
          "name": "Blood Pressure",
          "unitsDisplayName": "mmHg",
          "rowType": "1",
          "valueType": "4",
          "decimalPlaces": 0
        },
        {
          "id": "row-hr",
          "name": "Pulse",
          "unitsDisplayName": null,
          "rowType": "1",
          "valueType": "1",
          "decimalPlaces": 0
        },
        {
          "id": "row-wt",
          "name": "Weight",
          "unitsDisplayName": "lbs",
          "rowType": "1",
          "valueType": "5",
          "decimalPlaces": 0
        },
        {
          "id": "row-ht",
          "name": "Height",
          "unitsDisplayName": "ft",
          "rowType": "1",
          "valueType": "6",
          "decimalPlaces": 0
        }
      ],
      "rowGroups": [
        {
          "id": "-1",
          "name": "",
          "rowIds": [
            "row-bp",
            "row-hr",
            "row-wt",
            "row-ht"
          ]
        }
      ],
      "readings": [
        {
          "rowId": "row-bp",
          "instantTakenIso": "2026-01-10T09:00:00",
          "timeZone": "America/New_York",
          "stringValue": "145/95",
          "numericValue": null,
          "value": "145/95",
          "isAbnormal": true,
          "entryType": "clinical",
          "documentationSource": "34000"
        },
        {
          "rowId": "row-hr",
          "instantTakenIso": "2026-01-10T09:00:00",
          "timeZone": "America/New_York",
          "stringValue": "",
          "numericValue": 88,
          "value": "88",
          "isAbnormal": false,
          "entryType": "clinical",
          "documentationSource": "34000"
        },
        {
          "rowId": "row-wt",
          "instantTakenIso": "2026-01-10T09:00:00",
          "timeZone": "America/New_York",
          "stringValue": "",
          "numericValue": 4160,
          "value": "260",
          "isAbnormal": false,
          "entryType": "clinical",
          "documentationSource": "34000"
        },
        {
          "rowId": "row-ht",
          "instantTakenIso": "2026-01-10T09:00:00",
          "timeZone": "America/New_York",
          "stringValue": "",
          "numericValue": 72,
          "value": "6' 0\"",
          "isAbnormal": false,
          "entryType": "clinical",
          "documentationSource": "34000"
        },
        {
          "rowId": "row-bp",
          "instantTakenIso": "2025-07-15T10:30:00",
          "timeZone": "America/New_York",
          "stringValue": "150/98",
          "numericValue": null,
          "value": "150/98",
          "isAbnormal": true,
          "entryType": "clinical",
          "documentationSource": "34002"
        },
        {
          "rowId": "row-bp",
          "instantTakenIso": "2025-01-20T08:15:00",
          "timeZone": "America/New_York",
          "stringValue": "142/92",
          "numericValue": null,
          "value": "142/92",
          "isAbnormal": false,
          "entryType": "clinical",
          "documentationSource": "34002"
        }
      ]
    }
  ]
}
```

</details>

---

### `get_immunizations`

Vaccination history.

<details>
<summary><code>mode: raw</code> (891 chars)</summary>

```json
{
  "organizationImmunizationList": [
    {
      "organization": {
        "organizationId": "",
        "organizationName": "Springfield General Hospital",
        "logoUrl": "",
        "isLocal": false,
        "isSSO": false,
        "incompleteH2GSetup": false,
        "address": [],
        "linkType": 0,
        "currentlyLoadingData": false,
        "errorLoadingData": false,
        "hasValidRefreshToken": false,
        "shouldRemindForUpdate": false,
        "showInRefreshBanner": false,
        "disclaimerOverride": false,
        "isMyChartCentral": false
      },
      "orgImmunizations": [
        {
          "id": "IMM-001",
          "name": "Influenza (Flu)",
          "formattedAdministeredDates": [
            "10/01/2025",
            "10/15/2024"
          ]
        },
        {
          "id": "IMM-002",
          "name": "Tdap",
          "formattedAdministeredDates": [
            "05/12/2020"
          ]
        },
        {
          "id": "IMM-003",
          "name": "COVID-19 Vaccine",
          "formattedAdministeredDates": [
            "09/01/2025",
            "03/15/2024"
          ]
        },
        {
          "id": "IMM-004",
          "name": "Hepatitis B",
          "formattedAdministeredDates": [
            "01/20/1990",
            "02/20/1990",
            "07/20/1990"
          ]
        }
      ],
      "showViewDetailsLink": false
    }
  ],
  "showPersonalNotes": false,
  "immunizationsUrl": ""
}
```

</details>

<details>
<summary><code>mode: standard</code> (432 chars)</summary>

## immunizations (4)

| name | formattedAdministeredDates | id | organizationName |
| - | - | - | - |
| Influenza (Flu) | 10/01/2025, 10/15/2024 | IMM-001 | Springfield General Hospital |
| Tdap | 05/12/2020 | IMM-002 | Springfield General Hospital |
| COVID-19 Vaccine | 09/01/2025, 03/15/2024 | IMM-003 | Springfield General Hospital |
| Hepatitis B | 01/20/1990, 02/20/1990, 07/20/1990 | IMM-004 | Springfield General Hospital |

</details>

<details>
<summary><code>mode: concise</code> (236 chars)</summary>

## immunizations (4)

| name | formattedAdministeredDates |
| - | - |
| Influenza (Flu) | 10/01/2025, 10/15/2024 |
| Tdap | 05/12/2020 |
| COVID-19 Vaccine | 09/01/2025, 03/15/2024 |
| Hepatitis B | 01/20/1990, 02/20/1990, 07/20/1990 |

</details>

<details>
<summary><code>mode: json</code> (601 chars)</summary>

```json
{
  "immunizations": [
    {
      "name": "Influenza (Flu)",
      "formattedAdministeredDates": [
        "10/01/2025",
        "10/15/2024"
      ],
      "id": "IMM-001",
      "organizationName": "Springfield General Hospital"
    },
    {
      "name": "Tdap",
      "formattedAdministeredDates": [
        "05/12/2020"
      ],
      "id": "IMM-002",
      "organizationName": "Springfield General Hospital"
    },
    {
      "name": "COVID-19 Vaccine",
      "formattedAdministeredDates": [
        "09/01/2025",
        "03/15/2024"
      ],
      "id": "IMM-003",
      "organizationName": "Springfield General Hospital"
    },
    {
      "name": "Hepatitis B",
      "formattedAdministeredDates": [
        "01/20/1990",
        "02/20/1990",
        "07/20/1990"
      ],
      "id": "IMM-004",
      "organizationName": "Springfield General Hospital"
    }
  ]
}
```

</details>

---

### `get_preventive_care`

Preventive care recommendations — overdue and upcoming screenings.

<details>
<summary><code>mode: raw</code> (5097 chars)</summary>

```json
{
  "HealthAdvisoryViewModelList": [
    {
      "TopicId": "32",
      "CareGapType": "10",
      "Name": "Colonoscopy",
      "DueDateISO": "2024-01-01",
      "LastCompletedDateISO": "2014-01-01",
      "PostponedDateISO": "",
      "LastDoneDateISO": "2014-01-01",
      "StatusCode": "100_OVERDUE",
      "DueDateOverride": "Due",
      "Status": "Overdue",
      "CanRequestAppointment": true,
      "CanScheduleAppointment": false,
      "IsProviderFirst": false,
      "ContentLinkURL": "https://healthwise.example.org/colonoscopy",
      "ContentLinkTarget": "_blank",
      "FormattedDueDate": "January 1, 2024",
      "FormattedPostponedDate": "",
      "FormattedLastDoneDate": "January 1, 2014",
      "FormattedLastCompletedDate": "January 1, 2014",
      "FormattedDoneDates": [
        "January 1, 2014"
      ],
      "UpdateInformation": {
        "CanMarkAsComplete": false,
        "EarliestCompletionDateISO": "",
        "IsUpdatePending": false,
        "FormattedEnteredDate": null,
        "CanSubmitAttestation": false,
        "HasActiveAttestation": false,
        "HasHSDeclinedAttestation": false,
        "AttestationVersion": 0,
        "PotentialCompletionInfo": {
          "RelevantAttestationTopicID": null,
          "AttestationStatus": 0,
          "ServiceDateISO": "",
          "ServiceDateFormatted": "",
          "ServiceLocation": "",
          "Comments": "",
          "DocumentID": null
        },
        "FormattedPendingAttestedDates": [],
        "CanHideReminderFromHomePage": false,
        "IsHomePageReminderSnoozed": false,
        "HomePageReminderSnoozedUntilDateISO": "",
        "HomePageReminderSnoozedUntilDate": "",
        "HomePageReminderSnoozeDefaultDuration": 0
      },
      "HasUpcomingOrder": false,
      "HasScheduledOrder": false,
      "OrderId": "",
      "OrderTicketId": "",
      "IsActionable": true,
      "ActionDateISO": "2024-01-01",
      "SchedReasonForVisit": "",
      "SchedAppointmentDateISO": "",
      "SchedAppointmentCSN": "",
      "IsSchedulingSuppressed": false,
      "IsAppointmentPotentialCompletion": false,
      "FormattedSchedAppointmentDateISO": "",
      "LastRequestedDateISO": "",
      "FormattedLastRequestedDate": ""
    },
    {
      "TopicId": "9",
      "CareGapType": "22",
      "Name": "Influenza Vaccine",
      "DueDateISO": "2026-10-01",
      "LastCompletedDateISO": "2025-10-05",
      "PostponedDateISO": "",
      "LastDoneDateISO": "2025-10-05",
      "StatusCode": "500_NOTDUE",
      "DueDateOverride": "",
      "Status": "Not due",
      "CanRequestAppointment": false,
      "CanScheduleAppointment": false,
      "IsProviderFirst": false,
      "ContentLinkURL": "https://healthwise.example.org/influenza-vaccine",
      "ContentLinkTarget": "_blank",
      "FormattedDueDate": "October 1, 2026",
      "FormattedPostponedDate": "",
      "FormattedLastDoneDate": "October 5, 2025",
      "FormattedLastCompletedDate": "October 5, 2025",
      "FormattedDoneDates": [
        "October 5, 2025"
      ],
      "UpdateInformation": {
        "CanMarkAsComplete": false,
        "EarliestCompletionDateISO": "",
        "IsUpdatePending": false,
        "FormattedEnteredDate": null,
        "CanSubmitAttestation": false,
        "HasActiveAttestation": false,
        "HasHSDeclinedAttestation": false,
        "AttestationVersion": 0,
        "PotentialCompletionInfo": {
          "RelevantAttestationTopicID": null,
          "AttestationStatus": 0,
          "ServiceDateISO": "",
          "ServiceDateFormatted": "",
          "ServiceLocation": "",
          "Comments": "",
          "DocumentID": null
        },
        "FormattedPendingAttestedDates": [],
        "CanHideReminderFromHomePage": false,
        "IsHomePageReminderSnoozed": false,
        "HomePageReminderSnoozedUntilDateISO": "",
        "HomePageReminderSnoozedUntilDate": "",
        "HomePageReminderSnoozeDefaultDuration": 0
      },
      "HasUpcomingOrder": false,
      "HasScheduledOrder": false,
      "OrderId": "",
      "OrderTicketId": "",
      "IsActionable": false,
      "ActionDateISO": "",
      "SchedReasonForVisit": "",
      "SchedAppointmentDateISO": "",
      "SchedAppointmentCSN": "",
      "IsSchedulingSuppressed": false,
      "IsAppointmentPotentialCompletion": false,
      "FormattedSchedAppointmentDateISO": "",
      "LastRequestedDateISO": "",
      "FormattedLastRequestedDate": ""
    },
    {
      "TopicId": "25",
      "CareGapType": "31",
      "Name": "Lipid Panel",
      "DueDateISO": "",
      "LastCompletedDateISO": "2026-01-10",
      "PostponedDateISO": "",
      "LastDoneDateISO": "2026-01-10",
      "StatusCode": "700_SATISFIED",
      "DueDateOverride": "",
      "Status": "Completed",
      "CanRequestAppointment": false,
      "CanScheduleAppointment": false,
      "IsProviderFirst": false,
      "ContentLinkURL": "https://healthwise.example.org/lipid-panel",
      "ContentLinkTarget": "_blank",
      "FormattedDueDate": "",
      "FormattedPostponedDate": "",
      "FormattedLastDoneDate": "January 10, 2026",
      "FormattedLastCompletedDate": "January 10, 2026",
      "FormattedDoneDates": [
        "January 10, 2026",
        "January 12, 2024"
      ],
      "UpdateInformation": {
        "CanMarkAsComplete": false,
        "EarliestCompletionDateISO": "",
        "IsUpdatePending": false,
        "FormattedEnteredDate": null,
        "CanSubmitAttestation": false,
        "HasActiveAttestation": false,
        "HasHSDeclinedAttestation": false,
        "AttestationVersion": 0,
        "PotentialCompletionInfo": {
          "RelevantAttestationTopicID": null,
          "AttestationStatus": 0,
          "ServiceDateISO": "",
          "ServiceDateFormatted": "",
          "ServiceLocation": "",
          "Comments": "",
          "DocumentID": null
        },
        "FormattedPendingAttestedDates": [],
        "CanHideReminderFromHomePage": false,
        "IsHomePageReminderSnoozed": false,
        "HomePageReminderSnoozedUntilDateISO": "",
        "HomePageReminderSnoozedUntilDate": "",
        "HomePageReminderSnoozeDefaultDuration": 0
      },
      "HasUpcomingOrder": false,
      "HasScheduledOrder": false,
      "OrderId": "",
      "OrderTicketId": "",
      "IsActionable": false,
      "ActionDateISO": "",
      "SchedReasonForVisit": "",
      "SchedAppointmentDateISO": "",
      "SchedAppointmentCSN": "",
      "IsSchedulingSuppressed": false,
      "IsAppointmentPotentialCompletion": false,
      "FormattedSchedAppointmentDateISO": "",
      "LastRequestedDateISO": "",
      "FormattedLastRequestedDate": ""
    }
  ],
  "HealthAdvisorySettings": {
    "FormattedGeneralVisitDate": "",
    "GeneralVisitCSN": "",
    "HasApptDetailsSecurity": true,
    "HasUpcomingApptSecurity": true
  }
}
```

</details>

<details>
<summary><code>mode: standard</code> (6303 chars)</summary>

## items (3)

### items 1

- **TopicId**: 32
- **CareGapType**: 10
- **Name**: Colonoscopy
- **DueDateISO**: 2024-01-01
- **LastCompletedDateISO**: 2014-01-01
- **PostponedDateISO**: (empty)
- **LastDoneDateISO**: 2014-01-01
- **StatusCode**: 100_OVERDUE
- **DueDateOverride**: Due
- **Status**: Overdue
- **CanRequestAppointment**: true
- **CanScheduleAppointment**: false
- **IsProviderFirst**: false
- **ContentLinkURL**: https://healthwise.example.org/colonoscopy
- **ContentLinkTarget**: _blank
- **FormattedDueDate**: January 1, 2024
- **FormattedPostponedDate**: (empty)
- **FormattedLastDoneDate**: January 1, 2014
- **FormattedLastCompletedDate**: January 1, 2014
- **FormattedDoneDates**: January 1, 2014

#### UpdateInformation

- **CanMarkAsComplete**: false
- **EarliestCompletionDateISO**: (empty)
- **IsUpdatePending**: false
- **FormattedEnteredDate**: (none)
- **CanSubmitAttestation**: false
- **HasActiveAttestation**: false
- **HasHSDeclinedAttestation**: false
- **AttestationVersion**: 0

##### PotentialCompletionInfo

- **RelevantAttestationTopicID**: (none)
- **AttestationStatus**: 0
- **ServiceDateISO**: (empty)
- **ServiceDateFormatted**: (empty)
- **ServiceLocation**: (empty)
- **Comments**: (empty)
- **DocumentID**: (none)
- **FormattedPendingAttestedDates**: (none)
- **CanHideReminderFromHomePage**: false
- **IsHomePageReminderSnoozed**: false
- **HomePageReminderSnoozedUntilDateISO**: (empty)
- **HomePageReminderSnoozedUntilDate**: (empty)
- **HomePageReminderSnoozeDefaultDuration**: 0
- **HasUpcomingOrder**: false
- **HasScheduledOrder**: false
- **OrderId**: (empty)
- **OrderTicketId**: (empty)
- **IsActionable**: true
- **ActionDateISO**: 2024-01-01
- **SchedReasonForVisit**: (empty)
- **SchedAppointmentDateISO**: (empty)
- **SchedAppointmentCSN**: (empty)
- **IsSchedulingSuppressed**: false
- **IsAppointmentPotentialCompletion**: false
- **FormattedSchedAppointmentDateISO**: (empty)
- **LastRequestedDateISO**: (empty)
- **FormattedLastRequestedDate**: (empty)
- **dueStatus**: overdue

### items 2

- **TopicId**: 9
- **CareGapType**: 22
- **Name**: Influenza Vaccine
- **DueDateISO**: 2026-10-01
- **LastCompletedDateISO**: 2025-10-05
- **PostponedDateISO**: (empty)
- **LastDoneDateISO**: 2025-10-05
- **StatusCode**: 500_NOTDUE
- **DueDateOverride**: (empty)
- **Status**: Not due
- **CanRequestAppointment**: false
- **CanScheduleAppointment**: false
- **IsProviderFirst**: false
- **ContentLinkURL**: https://healthwise.example.org/influenza-vaccine
- **ContentLinkTarget**: _blank
- **FormattedDueDate**: October 1, 2026
- **FormattedPostponedDate**: (empty)
- **FormattedLastDoneDate**: October 5, 2025
- **FormattedLastCompletedDate**: October 5, 2025
- **FormattedDoneDates**: October 5, 2025

#### UpdateInformation

- **CanMarkAsComplete**: false
- **EarliestCompletionDateISO**: (empty)
- **IsUpdatePending**: false
- **FormattedEnteredDate**: (none)
- **CanSubmitAttestation**: false
- **HasActiveAttestation**: false
- **HasHSDeclinedAttestation**: false
- **AttestationVersion**: 0

##### PotentialCompletionInfo

- **RelevantAttestationTopicID**: (none)
- **AttestationStatus**: 0
- **ServiceDateISO**: (empty)
- **ServiceDateFormatted**: (empty)
- **ServiceLocation**: (empty)
- **Comments**: (empty)
- **DocumentID**: (none)
- **FormattedPendingAttestedDates**: (none)
- **CanHideReminderFromHomePage**: false
- **IsHomePageReminderSnoozed**: false
- **HomePageReminderSnoozedUntilDateISO**: (empty)
- **HomePageReminderSnoozedUntilDate**: (empty)
- **HomePageReminderSnoozeDefaultDuration**: 0
- **HasUpcomingOrder**: false
- **HasScheduledOrder**: false
- **OrderId**: (empty)
- **OrderTicketId**: (empty)
- **IsActionable**: false
- **ActionDateISO**: (empty)
- **SchedReasonForVisit**: (empty)
- **SchedAppointmentDateISO**: (empty)
- **SchedAppointmentCSN**: (empty)
- **IsSchedulingSuppressed**: false
- **IsAppointmentPotentialCompletion**: false
- **FormattedSchedAppointmentDateISO**: (empty)
- **LastRequestedDateISO**: (empty)
- **FormattedLastRequestedDate**: (empty)
- **dueStatus**: not_due

### items 3

- **TopicId**: 25
- **CareGapType**: 31
- **Name**: Lipid Panel
- **DueDateISO**: (empty)
- **LastCompletedDateISO**: 2026-01-10
- **PostponedDateISO**: (empty)
- **LastDoneDateISO**: 2026-01-10
- **StatusCode**: 700_SATISFIED
- **DueDateOverride**: (empty)
- **Status**: Completed
- **CanRequestAppointment**: false
- **CanScheduleAppointment**: false
- **IsProviderFirst**: false
- **ContentLinkURL**: https://healthwise.example.org/lipid-panel
- **ContentLinkTarget**: _blank
- **FormattedDueDate**: (empty)
- **FormattedPostponedDate**: (empty)
- **FormattedLastDoneDate**: January 10, 2026
- **FormattedLastCompletedDate**: January 10, 2026
- **FormattedDoneDates**: January 10, 2026, January 12, 2024

#### UpdateInformation

- **CanMarkAsComplete**: false
- **EarliestCompletionDateISO**: (empty)
- **IsUpdatePending**: false
- **FormattedEnteredDate**: (none)
- **CanSubmitAttestation**: false
- **HasActiveAttestation**: false
- **HasHSDeclinedAttestation**: false
- **AttestationVersion**: 0

##### PotentialCompletionInfo

- **RelevantAttestationTopicID**: (none)
- **AttestationStatus**: 0
- **ServiceDateISO**: (empty)
- **ServiceDateFormatted**: (empty)
- **ServiceLocation**: (empty)
- **Comments**: (empty)
- **DocumentID**: (none)
- **FormattedPendingAttestedDates**: (none)
- **CanHideReminderFromHomePage**: false
- **IsHomePageReminderSnoozed**: false
- **HomePageReminderSnoozedUntilDateISO**: (empty)
- **HomePageReminderSnoozedUntilDate**: (empty)
- **HomePageReminderSnoozeDefaultDuration**: 0
- **HasUpcomingOrder**: false
- **HasScheduledOrder**: false
- **OrderId**: (empty)
- **OrderTicketId**: (empty)
- **IsActionable**: false
- **ActionDateISO**: (empty)
- **SchedReasonForVisit**: (empty)
- **SchedAppointmentDateISO**: (empty)
- **SchedAppointmentCSN**: (empty)
- **IsSchedulingSuppressed**: false
- **IsAppointmentPotentialCompletion**: false
- **FormattedSchedAppointmentDateISO**: (empty)
- **LastRequestedDateISO**: (empty)
- **FormattedLastRequestedDate**: (empty)
- **dueStatus**: satisfied

## settings

- **FormattedGeneralVisitDate**: (empty)
- **GeneralVisitCSN**: (empty)
- **HasApptDetailsSecurity**: true
- **HasUpcomingApptSecurity**: true
- **unavailable**: (none)

</details>

<details>
<summary><code>mode: concise</code> (354 chars)</summary>

## items (3)

| Name | dueStatus | Status | FormattedDueDate | FormattedLastDoneDate |
| - | - | - | - | - |
| Colonoscopy | overdue | Overdue | January 1, 2024 | January 1, 2014 |
| Influenza Vaccine | not_due | Not due | October 1, 2026 | October 5, 2025 |
| Lipid Panel | satisfied | Completed | (empty) | January 10, 2026 |
- **unavailable**: (none)

</details>

<details>
<summary><code>mode: json</code> (5146 chars)</summary>

```json
{
  "items": [
    {
      "TopicId": "32",
      "CareGapType": "10",
      "Name": "Colonoscopy",
      "DueDateISO": "2024-01-01",
      "LastCompletedDateISO": "2014-01-01",
      "PostponedDateISO": "",
      "LastDoneDateISO": "2014-01-01",
      "StatusCode": "100_OVERDUE",
      "DueDateOverride": "Due",
      "Status": "Overdue",
      "CanRequestAppointment": true,
      "CanScheduleAppointment": false,
      "IsProviderFirst": false,
      "ContentLinkURL": "https://healthwise.example.org/colonoscopy",
      "ContentLinkTarget": "_blank",
      "FormattedDueDate": "January 1, 2024",
      "FormattedPostponedDate": "",
      "FormattedLastDoneDate": "January 1, 2014",
      "FormattedLastCompletedDate": "January 1, 2014",
      "FormattedDoneDates": [
        "January 1, 2014"
      ],
      "UpdateInformation": {
        "CanMarkAsComplete": false,
        "EarliestCompletionDateISO": "",
        "IsUpdatePending": false,
        "FormattedEnteredDate": null,
        "CanSubmitAttestation": false,
        "HasActiveAttestation": false,
        "HasHSDeclinedAttestation": false,
        "AttestationVersion": 0,
        "PotentialCompletionInfo": {
          "RelevantAttestationTopicID": null,
          "AttestationStatus": 0,
          "ServiceDateISO": "",
          "ServiceDateFormatted": "",
          "ServiceLocation": "",
          "Comments": "",
          "DocumentID": null
        },
        "FormattedPendingAttestedDates": [],
        "CanHideReminderFromHomePage": false,
        "IsHomePageReminderSnoozed": false,
        "HomePageReminderSnoozedUntilDateISO": "",
        "HomePageReminderSnoozedUntilDate": "",
        "HomePageReminderSnoozeDefaultDuration": 0
      },
      "HasUpcomingOrder": false,
      "HasScheduledOrder": false,
      "OrderId": "",
      "OrderTicketId": "",
      "IsActionable": true,
      "ActionDateISO": "2024-01-01",
      "SchedReasonForVisit": "",
      "SchedAppointmentDateISO": "",
      "SchedAppointmentCSN": "",
      "IsSchedulingSuppressed": false,
      "IsAppointmentPotentialCompletion": false,
      "FormattedSchedAppointmentDateISO": "",
      "LastRequestedDateISO": "",
      "FormattedLastRequestedDate": "",
      "dueStatus": "overdue"
    },
    {
      "TopicId": "9",
      "CareGapType": "22",
      "Name": "Influenza Vaccine",
      "DueDateISO": "2026-10-01",
      "LastCompletedDateISO": "2025-10-05",
      "PostponedDateISO": "",
      "LastDoneDateISO": "2025-10-05",
      "StatusCode": "500_NOTDUE",
      "DueDateOverride": "",
      "Status": "Not due",
      "CanRequestAppointment": false,
      "CanScheduleAppointment": false,
      "IsProviderFirst": false,
      "ContentLinkURL": "https://healthwise.example.org/influenza-vaccine",
      "ContentLinkTarget": "_blank",
      "FormattedDueDate": "October 1, 2026",
      "FormattedPostponedDate": "",
      "FormattedLastDoneDate": "October 5, 2025",
      "FormattedLastCompletedDate": "October 5, 2025",
      "FormattedDoneDates": [
        "October 5, 2025"
      ],
      "UpdateInformation": {
        "CanMarkAsComplete": false,
        "EarliestCompletionDateISO": "",
        "IsUpdatePending": false,
        "FormattedEnteredDate": null,
        "CanSubmitAttestation": false,
        "HasActiveAttestation": false,
        "HasHSDeclinedAttestation": false,
        "AttestationVersion": 0,
        "PotentialCompletionInfo": {
          "RelevantAttestationTopicID": null,
          "AttestationStatus": 0,
          "ServiceDateISO": "",
          "ServiceDateFormatted": "",
          "ServiceLocation": "",
          "Comments": "",
          "DocumentID": null
        },
        "FormattedPendingAttestedDates": [],
        "CanHideReminderFromHomePage": false,
        "IsHomePageReminderSnoozed": false,
        "HomePageReminderSnoozedUntilDateISO": "",
        "HomePageReminderSnoozedUntilDate": "",
        "HomePageReminderSnoozeDefaultDuration": 0
      },
      "HasUpcomingOrder": false,
      "HasScheduledOrder": false,
      "OrderId": "",
      "OrderTicketId": "",
      "IsActionable": false,
      "ActionDateISO": "",
      "SchedReasonForVisit": "",
      "SchedAppointmentDateISO": "",
      "SchedAppointmentCSN": "",
      "IsSchedulingSuppressed": false,
      "IsAppointmentPotentialCompletion": false,
      "FormattedSchedAppointmentDateISO": "",
      "LastRequestedDateISO": "",
      "FormattedLastRequestedDate": "",
      "dueStatus": "not_due"
    },
    {
      "TopicId": "25",
      "CareGapType": "31",
      "Name": "Lipid Panel",
      "DueDateISO": "",
      "LastCompletedDateISO": "2026-01-10",
      "PostponedDateISO": "",
      "LastDoneDateISO": "2026-01-10",
      "StatusCode": "700_SATISFIED",
      "DueDateOverride": "",
      "Status": "Completed",
      "CanRequestAppointment": false,
      "CanScheduleAppointment": false,
      "IsProviderFirst": false,
      "ContentLinkURL": "https://healthwise.example.org/lipid-panel",
      "ContentLinkTarget": "_blank",
      "FormattedDueDate": "",
      "FormattedPostponedDate": "",
      "FormattedLastDoneDate": "January 10, 2026",
      "FormattedLastCompletedDate": "January 10, 2026",
      "FormattedDoneDates": [
        "January 10, 2026",
        "January 12, 2024"
      ],
      "UpdateInformation": {
        "CanMarkAsComplete": false,
        "EarliestCompletionDateISO": "",
        "IsUpdatePending": false,
        "FormattedEnteredDate": null,
        "CanSubmitAttestation": false,
        "HasActiveAttestation": false,
        "HasHSDeclinedAttestation": false,
        "AttestationVersion": 0,
        "PotentialCompletionInfo": {
          "RelevantAttestationTopicID": null,
          "AttestationStatus": 0,
          "ServiceDateISO": "",
          "ServiceDateFormatted": "",
          "ServiceLocation": "",
          "Comments": "",
          "DocumentID": null
        },
        "FormattedPendingAttestedDates": [],
        "CanHideReminderFromHomePage": false,
        "IsHomePageReminderSnoozed": false,
        "HomePageReminderSnoozedUntilDateISO": "",
        "HomePageReminderSnoozedUntilDate": "",
        "HomePageReminderSnoozeDefaultDuration": 0
      },
      "HasUpcomingOrder": false,
      "HasScheduledOrder": false,
      "OrderId": "",
      "OrderTicketId": "",
      "IsActionable": false,
      "ActionDateISO": "",
      "SchedReasonForVisit": "",
      "SchedAppointmentDateISO": "",
      "SchedAppointmentCSN": "",
      "IsSchedulingSuppressed": false,
      "IsAppointmentPotentialCompletion": false,
      "FormattedSchedAppointmentDateISO": "",
      "LastRequestedDateISO": "",
      "FormattedLastRequestedDate": "",
      "dueStatus": "satisfied"
    }
  ],
  "settings": {
    "FormattedGeneralVisitDate": "",
    "GeneralVisitCSN": "",
    "HasApptDetailsSecurity": true,
    "HasUpcomingApptSecurity": true
  },
  "unavailable": []
}
```

</details>

---

### `get_medical_history`

Past medical, surgical, family and social history.

<details>
<summary><code>mode: raw</code> (1596 chars)</summary>

```json
{
  "surgicalHistory": {
    "surgeries": [
      {
        "surgeryName": "Triple Bypass",
        "surgeryDate": "11/05/1995"
      },
      {
        "surgeryName": "Crayon Removal from Brain",
        "surgeryDate": "03/12/2001"
      }
    ],
    "surgicalHistoryNotes": ""
  },
  "medicalHistory": {
    "diagnoses": [
      {
        "diagnosisName": "Obesity",
        "diagnosisDate": "01/15/2000"
      },
      {
        "diagnosisName": "Hypertension",
        "diagnosisDate": "03/20/2010"
      }
    ],
    "medicalHistoryNotes": "Patient has a history of donut-related incidents."
  },
  "familyHistoryAndStatus": {
    "familyMembers": [
      {
        "nameOrAlias": "Abraham Simpson",
        "sexId": "",
        "sexName": "",
        "genderId": "",
        "relationshipToPatientId": "",
        "relationshipToPatientName": "Father",
        "statusId": "",
        "statusName": "Living",
        "relativeAge": "",
        "relativeAgeEnd": "",
        "familyMemberId": "",
        "removeFamilyMember": false,
        "createdOnClient": false,
        "conditions": [
          "Heart disease",
          "Dementia"
        ],
        "changes": []
      },
      {
        "nameOrAlias": "Mona Simpson",
        "sexId": "",
        "sexName": "",
        "genderId": "",
        "relationshipToPatientId": "",
        "relationshipToPatientName": "Mother",
        "statusId": "",
        "statusName": "Deceased",
        "relativeAge": "",
        "relativeAgeEnd": "",
        "familyMemberId": "",
        "removeFamilyMember": false,
        "createdOnClient": false,
        "conditions": [],
        "changes": []
      }
    ],
    "familyHistoryNotes": "",
    "familyStatusNotes": ""
  },
  "socialHistory": {
    "smokingHistory": {
      "smokingTobaccoStatus": "",
      "smokingTobaccoTypes": [],
      "tobaccoUse": "",
      "smokingTobaccoQuitDate": "",
      "showSmokingTobaccoQuitDate": false
    },
    "smokelessHistory": {
      "smokelessTobaccoStatus": "",
      "smokelessTobaccoTypes": [],
      "smokelessQuitDate": "",
      "showSmokelessTobaccoQuitDate": false
    },
    "alcoholHistory": {
      "alcoholUse": "",
      "alcoholAmount": "",
      "alcoholUnit": ""
    },
    "socialHistoryNotes": "",
    "isProxy": false
  },
  "isShareEverywhere": false
}
```

</details>

<details>
<summary><code>mode: standard</code> (1266 chars)</summary>

## medicalHistory

### diagnoses (2)

| diagnosisName | diagnosisDate |
| - | - |
| Obesity | 01/15/2000 |
| Hypertension | 03/20/2010 |
- **medicalHistoryNotes**: Patient has a history of donut-related incidents.

## surgicalHistory

### surgeries (2)

| surgeryName | surgeryDate |
| - | - |
| Triple Bypass | 11/05/1995 |
| Crayon Removal from Brain | 03/12/2001 |
- **surgicalHistoryNotes**: (empty)

## familyHistoryAndStatus

### familyMembers (2)

| relationshipToPatientName | conditions | statusName | nameOrAlias | sexName | relativeAge | relativeAgeEnd |
| - | - | - | - | - | - | - |
| Father | Heart disease, Dementia | Living | Abraham Simpson | (empty) | (empty) | (empty) |
| Mother | | Deceased | Mona Simpson | (empty) | (empty) | (empty) |
- **familyHistoryNotes**: (empty)
- **familyStatusNotes**: (empty)

## socialHistory

### smokingHistory

- **smokingTobaccoStatus**: (empty)
- **tobaccoUse**: (empty)
- **smokingTobaccoTypes**: (none)
- **smokingTobaccoQuitDate**: (empty)

### smokelessHistory

- **smokelessTobaccoStatus**: (empty)
- **smokelessTobaccoTypes**: (none)
- **smokelessQuitDate**: (empty)

### alcoholHistory

- **alcoholUse**: (empty)
- **alcoholAmount**: (empty)
- **alcoholUnit**: (empty)
- **socialHistoryNotes**: (empty)

</details>

<details>
<summary><code>mode: concise</code> (501 chars)</summary>

## diagnoses (2)

| diagnosisName | diagnosisDate |
| - | - |
| Obesity | 01/15/2000 |
| Hypertension | 03/20/2010 |

## surgeries (2)

| surgeryName | surgeryDate |
| - | - |
| Triple Bypass | 11/05/1995 |
| Crayon Removal from Brain | 03/12/2001 |

## familyMembers (2)

| relationshipToPatientName | statusName | conditions |
| - | - | - |
| Father | Living | Heart disease, Dementia |
| Mother | Deceased | |
- **smokingTobaccoStatus**: (empty)
- **tobaccoUse**: (empty)
- **alcoholUse**: (empty)

</details>

<details>
<summary><code>mode: json</code> (1178 chars)</summary>

```json
{
  "medicalHistory": {
    "diagnoses": [
      {
        "diagnosisName": "Obesity",
        "diagnosisDate": "01/15/2000"
      },
      {
        "diagnosisName": "Hypertension",
        "diagnosisDate": "03/20/2010"
      }
    ],
    "medicalHistoryNotes": "Patient has a history of donut-related incidents."
  },
  "surgicalHistory": {
    "surgeries": [
      {
        "surgeryName": "Triple Bypass",
        "surgeryDate": "11/05/1995"
      },
      {
        "surgeryName": "Crayon Removal from Brain",
        "surgeryDate": "03/12/2001"
      }
    ],
    "surgicalHistoryNotes": ""
  },
  "familyHistoryAndStatus": {
    "familyMembers": [
      {
        "relationshipToPatientName": "Father",
        "conditions": [
          "Heart disease",
          "Dementia"
        ],
        "statusName": "Living",
        "nameOrAlias": "Abraham Simpson",
        "sexName": "",
        "relativeAge": "",
        "relativeAgeEnd": ""
      },
      {
        "relationshipToPatientName": "Mother",
        "conditions": [],
        "statusName": "Deceased",
        "nameOrAlias": "Mona Simpson",
        "sexName": "",
        "relativeAge": "",
        "relativeAgeEnd": ""
      }
    ],
    "familyHistoryNotes": "",
    "familyStatusNotes": ""
  },
  "socialHistory": {
    "smokingHistory": {
      "smokingTobaccoStatus": "",
      "tobaccoUse": "",
      "smokingTobaccoTypes": [],
      "smokingTobaccoQuitDate": ""
    },
    "smokelessHistory": {
      "smokelessTobaccoStatus": "",
      "smokelessTobaccoTypes": [],
      "smokelessQuitDate": ""
    },
    "alcoholHistory": {
      "alcoholUse": "",
      "alcoholAmount": "",
      "alcoholUnit": ""
    },
    "socialHistoryNotes": ""
  }
}
```

</details>

---

### `get_goals`

Care team goals and patient-set goals.

<details>
<summary><code>mode: raw</code> (2849 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/goals/LoadCareTeamGoals",
      "method": "POST",
      "requestBody": {
        "FullLoad": true
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "careTeamGoals": [
          {
            "goalId": "IGO-1001",
            "title": "Lose 50 lbs",
            "goalType": 3,
            "complianceType": 1,
            "createdByUser": "Julius Hibbert, MD",
            "creationDate": "01/10/2026",
            "readings": [
              {
                "value": "260",
                "numericValue": 260,
                "instantTakenIso": "2026-01-10T09:00:00Z",
                "pattern": "lt",
                "target1": "210"
              },
              {
                "value": "252",
                "numericValue": 252,
                "instantTakenIso": "2026-03-14T09:00:00Z",
                "pattern": "lt",
                "target1": "210"
              }
            ]
          },
          {
            "goalId": "IGO-1002",
            "title": "Lower cholesterol",
            "goalType": 5,
            "complianceType": 1,
            "createdByUser": "Julius Hibbert, MD",
            "creationDate": "01/10/2026",
            "readings": [
              {
                "value": "280",
                "numericValue": 280,
                "instantTakenIso": "2026-01-10T09:00:00Z",
                "pattern": "lt",
                "target1": "200"
              }
            ]
          }
        ],
        "hasChartGraphSecurity": false,
        "isSharingNotesEnabled": false,
        "quickLinkDictionary": {
          "HealthSummary": "",
          "HealthIssues": "",
          "Allergies": "",
          "Immunizations": "",
          "PreventiveCare": "",
          "Medications": "",
          "TrackMyHealth": ""
        }
      }
    },
    {
      "path": "/api/goals/LoadPatientGoals",
      "method": "POST",
      "requestBody": {},
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "patientGoals": [
          {
            "goalId": "PGO-2001",
            "goalType": 6,
            "readings": [],
            "complianceType": 0,
            "lastUpdatedDate": "01/15/2026",
            "creationDate": "01/15/2026",
            "isSharingNotesEnabled": false,
            "text": "Eat one vegetable per week"
          },
          {
            "goalId": "",
            "goalType": 0,
            "readings": [],
            "complianceType": 0,
            "lastUpdatedDate": "",
            "creationDate": "",
            "isSharingNotesEnabled": false,
            "text": ""
          }
        ],
        "hasChartGraphSecurity": false,
        "isSharingNotesEnabled": false,
        "quickLinkDictionary": {
          "HealthSummary": "",
          "HealthIssues": "",
          "Allergies": "",
          "Immunizations": "",
          "PreventiveCare": "",
          "Medications": "",
          "TrackMyHealth": ""
        }
      }
    },
    {
      "path": "/app/goals",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\" dir=\"ltr\">\n<head>\n  <title>MyChart</title>\n  <meta http-equiv=\"content-type\" content=\"text/html; charset=utf-8\" />\n</head>\n<body>\n  <div class='hidden' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <div></div>\n</body>\n</html>",
      "purpose": "token"
    }
  ]
}
```

</details>

<details>
<summary><code>mode: standard</code> (1100 chars)</summary>

## careTeamGoals (2)

### careTeamGoals 1

- **goalId**: IGO-1001
- **title**: Lose 50 lbs
- **goalType**: 3
- **complianceType**: 1
- **createdByUser**: Julius Hibbert, MD
- **creationDate**: 01/10/2026

#### readings (2)

| value | numericValue | instantTakenIso | pattern | target1 |
| - | - | - | - | - |
| 260 | 260 | 2026-01-10T09:00:00Z | lt | 210 |
| 252 | 252 | 2026-03-14T09:00:00Z | lt | 210 |
- **source**: care_team

### careTeamGoals 2

- **goalId**: IGO-1002
- **title**: Lower cholesterol
- **goalType**: 5
- **complianceType**: 1
- **createdByUser**: Julius Hibbert, MD
- **creationDate**: 01/10/2026

#### readings (1)

| value | numericValue | instantTakenIso | pattern | target1 |
| - | - | - | - | - |
| 280 | 280 | 2026-01-10T09:00:00Z | lt | 200 |
- **source**: care_team

## patientGoals (1)

| goalId | goalType | readings | complianceType | lastUpdatedDate | creationDate | isSharingNotesEnabled | text | source |
| - | - | - | - | - | - | - | - | - |
| PGO-2001 | 6 | | 0 | 01/15/2026 | 01/15/2026 | false | Eat one vegetable per week | patient |
- **unavailable**: (none)

</details>

<details>
<summary><code>mode: concise</code> (1100 chars)</summary>

## careTeamGoals (2)

### careTeamGoals 1

- **goalId**: IGO-1001
- **title**: Lose 50 lbs
- **goalType**: 3
- **complianceType**: 1
- **createdByUser**: Julius Hibbert, MD
- **creationDate**: 01/10/2026

#### readings (2)

| value | numericValue | instantTakenIso | pattern | target1 |
| - | - | - | - | - |
| 260 | 260 | 2026-01-10T09:00:00Z | lt | 210 |
| 252 | 252 | 2026-03-14T09:00:00Z | lt | 210 |
- **source**: care_team

### careTeamGoals 2

- **goalId**: IGO-1002
- **title**: Lower cholesterol
- **goalType**: 5
- **complianceType**: 1
- **createdByUser**: Julius Hibbert, MD
- **creationDate**: 01/10/2026

#### readings (1)

| value | numericValue | instantTakenIso | pattern | target1 |
| - | - | - | - | - |
| 280 | 280 | 2026-01-10T09:00:00Z | lt | 200 |
- **source**: care_team

## patientGoals (1)

| goalId | goalType | readings | complianceType | lastUpdatedDate | creationDate | isSharingNotesEnabled | text | source |
| - | - | - | - | - | - | - | - | - |
| PGO-2001 | 6 | | 0 | 01/15/2026 | 01/15/2026 | false | Eat one vegetable per week | patient |
- **unavailable**: (none)

</details>

<details>
<summary><code>mode: json</code> (942 chars)</summary>

```json
{
  "careTeamGoals": [
    {
      "goalId": "IGO-1001",
      "title": "Lose 50 lbs",
      "goalType": 3,
      "complianceType": 1,
      "createdByUser": "Julius Hibbert, MD",
      "creationDate": "01/10/2026",
      "readings": [
        {
          "value": "260",
          "numericValue": 260,
          "instantTakenIso": "2026-01-10T09:00:00Z",
          "pattern": "lt",
          "target1": "210"
        },
        {
          "value": "252",
          "numericValue": 252,
          "instantTakenIso": "2026-03-14T09:00:00Z",
          "pattern": "lt",
          "target1": "210"
        }
      ],
      "source": "care_team"
    },
    {
      "goalId": "IGO-1002",
      "title": "Lower cholesterol",
      "goalType": 5,
      "complianceType": 1,
      "createdByUser": "Julius Hibbert, MD",
      "creationDate": "01/10/2026",
      "readings": [
        {
          "value": "280",
          "numericValue": 280,
          "instantTakenIso": "2026-01-10T09:00:00Z",
          "pattern": "lt",
          "target1": "200"
        }
      ],
      "source": "care_team"
    }
  ],
  "patientGoals": [
    {
      "goalId": "PGO-2001",
      "goalType": 6,
      "readings": [],
      "complianceType": 0,
      "lastUpdatedDate": "01/15/2026",
      "creationDate": "01/15/2026",
      "isSharingNotesEnabled": false,
      "text": "Eat one vegetable per week",
      "source": "patient"
    }
  ],
  "unavailable": []
}
```

</details>

---

### `get_upcoming_visits`

Upcoming appointments.

<details>
<summary><code>mode: raw</code> (6371 chars)</summary>

```json
{
  "LaterVisitsList": [
    {
      "HasPaymentFeature": true,
      "HasQuestionnaireFeature": true,
      "HasNewPvdFeature": false,
      "PrimaryDate": "04/15/2026 09:00:00 AM",
      "CsnForECheckIn": "CSN-HOMER-001",
      "UnverifiedProxyJumpUrl": null,
      "RescheduledDatString": null,
      "IsNoShow": false,
      "LeftWithoutSeen": false,
      "DischargeDate": null,
      "HasDownloadSummaryLink": false,
      "HasTransmitSummaryLink": false,
      "CanRedirectToApptDetails": false,
      "PastVisitBucket": null,
      "IsClinicalInformationAvailable": false,
      "OwnedBy": 0,
      "AdmissionDateRange": null,
      "IsApptDetailsEnabled": true,
      "IsRequestCancelEnabled": true,
      "IsDirectCancelEnabled": true,
      "IsRescheduleEnabled": true,
      "IsCopayEnabled": true,
      "IsVisitSummaryEnabled": true,
      "IsDownloadSummaryEnabled": true,
      "IsTransmitCEEnabled": true,
      "IsTransmitDirectEnabled": false,
      "IsDischargeInstrEnabled": true,
      "IsPatHandoutsEnabled": false,
      "IsIPReviewEnabled": false,
      "IsDischargeSummaryEnabled": true,
      "IsProviderLinkEnabled": true,
      "IsPreadmissionEnabled": true,
      "IsEcheckInCompleted": false,
      "Csn": "CSN-HOMER-001",
      "Id": "VISIT-HOMER-001",
      "ReferenceID": "",
      "OrganizationLinks": [],
      "PrimaryOrganizationLink": null,
      "Organization": {
        "OrganizationId": "ORG-SPRINGFIELD",
        "OrganizationIdentifier": null,
        "RelatedOrganizations": null,
        "HasChildOrgs": false,
        "CELocationId": null,
        "WebsiteName": null,
        "OrganizationName": "",
        "MyChartAppName": null,
        "SsnLabel": null,
        "IsLocal": false,
        "LogoUrl": "",
        "TermsAndConditionsUrl": null,
        "ProxyTermsAndConditionsUrl": null,
        "Address": [],
        "DisplayAddress": null,
        "ContactInformation": null,
        "UrlList": null,
        "IsSSO": false,
        "IncompleteH2GSetup": false,
        "LastEncounterInfo": null,
        "IsGeneric": false,
        "PayerOrgDetails": {
          "OrganizationId": null,
          "IsPayerOnly": false,
          "IsPayvider": false,
          "IsPayer": false,
          "IsPayerLicensedForMyChart": false,
          "PayerChildWebsiteName": null,
          "PayerDXO": null,
          "PayerCvgLogo": null,
          "PayerCvgLogoMagicId": null,
          "PayerCvgToken": null,
          "PayerCvgName": null
        },
        "IsMyChartCentral": false,
        "IsSameOrganization": false
      },
      "EncodedOrgID": null,
      "Month": 4,
      "DateOfMonth": "15",
      "Year": "2026",
      "IsLocal": false,
      "IsNonEpic": false,
      "IsSingleProvider": true,
      "Telemedicine": null,
      "EVisit": null,
      "CanShowTelemedicine": false,
      "Dat": "67675",
      "Date": "Wednesday April 15, 2026",
      "Time": "9:00 AM",
      "IsAM": true,
      "IsClientTime": false,
      "ClientTimeZoneMarker": "",
      "EncounterType": 0,
      "VisitTypeName": "Annual Physical",
      "Instant": "/Date(1776258000000)/",
      "ArrivalTime": null,
      "CanShowArrivalTime": false,
      "EarlyArrivalReason": null,
      "DurationInMinutes": null,
      "HasDuration": false,
      "Copay": null,
      "CanShowPayments": false,
      "ShortDate": "4/15/2026",
      "IsTimeToBeDetermined": false,
      "IsHideVisitTime": false,
      "CanShowAppointmentTime": true,
      "TimeZone": "America/New_York",
      "Providers": [
        {
          "EncryptedId": "PROV-HIBBERT",
          "Name": "Julius Hibbert, MD",
          "Type": 0,
          "PhotoUrl": "",
          "PhotoLink": "",
          "WebPageUrl": "",
          "HasPhotoOnBlob": false,
          "PhotoBlobToken": "",
          "IsPerson": true,
          "Department": {
            "Id": "",
            "Name": "",
            "Address": [],
            "HasAddress": false,
            "PhoneNumber": "",
            "Instructions": [],
            "ShouldShowInstructions": false,
            "TimeZone": "",
            "ArrivalLocation": "",
            "Specialty": {
              "Value": "",
              "Title": "",
              "TitleUtf8": null,
              "Abbreviation": ""
            },
            "CanShowDrivingDirections": false,
            "IsPreadmissionLocation": false
          },
          "PhotoClass": ""
        }
      ],
      "OtherProviders": [],
      "NumberOfOthers": 0,
      "PrimaryProvider": {
        "EncryptedId": "PROV-HIBBERT",
        "Name": "Julius Hibbert, MD",
        "Type": 0,
        "PhotoUrl": "",
        "PhotoLink": "",
        "WebPageUrl": "",
        "HasPhotoOnBlob": false,
        "PhotoBlobToken": "",
        "IsPerson": true,
        "Department": {
          "Id": "",
          "Name": "",
          "Address": [],
          "HasAddress": false,
          "PhoneNumber": "",
          "Instructions": [],
          "ShouldShowInstructions": false,
          "TimeZone": "",
          "ArrivalLocation": "",
          "Specialty": {
            "Value": "",
            "Title": "",
            "TitleUtf8": null,
            "Abbreviation": ""
          },
          "CanShowDrivingDirections": false,
          "IsPreadmissionLocation": false
        },
        "PhotoClass": ""
      },
      "PrimaryProviderName": "Julius Hibbert, MD",
      "PrimaryDepartment": {
        "Id": "DEP-SGH-PRIMARY",
        "Name": "Springfield General Hospital",
        "Address": [
          "123 Main Street",
          "Springfield, NT 49007"
        ],
        "HasAddress": true,
        "PhoneNumber": "555-0100",
        "Instructions": [],
        "ShouldShowInstructions": false,
        "TimeZone": "America/New_York",
        "ArrivalLocation": "",
        "Specialty": {
          "Value": "",
          "Title": "",
          "TitleUtf8": null,
          "Abbreviation": ""
        },
        "CanShowDrivingDirections": false,
        "IsPreadmissionLocation": false
      },
      "CanRequestCancel": false,
      "IsCanceled": false,
      "CanReschedule": true,
      "RescheduledDat": "",
      "IsDetailsEnabled": false,
      "IsInHomeVisit": false,
      "ECheckIn": {
        "Status": {
          "Value": "",
          "Title": "",
          "Abbreviation": ""
        },
        "IsNotStarted": false,
        "IsInProgress": false,
        "IsComplete": false,
        "Barcode": "",
        "HasBarcodeStep": false,
        "ClinicSteps": [],
        "RequiredECheckInSteps": [],
        "OptionalECheckInSteps": null,
        "UnavailableECheckInSteps": null,
        "HasQuestionnaireLink": false,
        "IsAdmission": false,
        "IsSurgery": false,
        "IsQnrAfterBarcode": false,
        "IsConfirmationView": false,
        "SignUpLink": null,
        "HasSignUpLink": false,
        "IsRequiredForTelemedicine": false,
        "CanShow": false,
        "HasPaymentECheckInStep": false,
        "HasQuestionnaireStep": false,
        "IsInHelloPatientWindow": false,
        "MultiPhaseOn": false
      },
      "CanShowECheckIn": false,
      "ShouldDeprecateECheckInBrand": false,
      "CanShowECheckInComplete": false,
      "IsECheckInComplete": false,
      "NextIncompleteVisitECheckInCsn": null,
      "IsEcheckInEnabled": false,
      "IsECheckInIncomplete": false,
      "CanECheckIn": false,
      "ShouldShowECheckInInGuideBanner": false,
      "CanShowAddToCalendar": false,
      "IsPastVisit": false,
      "HighlightDate": "4/15/2026",
      "IsDrivingDirectionsEnabled": false,
      "ConfirmationStatus": 0,
      "IsConfirmed": false,
      "IsCancelRequestSent": false,
      "CanDirectlyCancel": true,
      "IsUsingFallbackVisitTypeName": false,
      "ChiefComplaint": "",
      "Diagnoses": null,
      "HasSentUpgradeRequest": false,
      "CanSendUpgradeRequest": false,
      "IsUserInitiatedArrivalAllowed": false,
      "SelfArrivalMechanism": 0,
      "SelfArrivalBannerViewModel": null,
      "GeolocationArrival": 0,
      "ArrivalStatus": 0,
      "PatientNextStepInstructions": "",
      "ArrivalAdditionalActions": [],
      "IsProxyRequestMinorFormOn": false,
      "ProxyRequestMinorForm": "",
      "GuestPatientFirstName": null,
      "TelehealthMode": 0,
      "IsUnverifiedOnDemandVideoVisit": false,
      "EncryptedLvvId": null,
      "InProgress": false,
      "IsResidentialMed": false,
      "ShowPFIOLink": false,
      "IsCEOptedIn": false,
      "UserMyChartStatus": 0,
      "EncounterIsSurgery": false,
      "EncounterIsEDVisit": false,
      "IsPreadmission": false,
      "SurgeryTimeOfDay": null,
      "PreadmissionLocation": null,
      "Cases": null,
      "IsHovPreadmission": false,
      "HasProcedures": false,
      "NumberOfProcedures": 0,
      "SurgicalProcedures": null,
      "ComponentVisits": null,
      "HasComponentVisits": false,
      "HasPaymentInfo": false,
      "IsFullyPaid": false,
      "CompleteECheckInCount": 0,
      "TotalECheckInCount": 0,
      "IsClinicalNoteAvailable": false
    }
  ],
  "NextNDaysVisits": [],
  "InProgressVisits": [],
  "HighlightDays": [
    "4/15/2026"
  ],
  "HasPVG": false
}
```

</details>

<details>
<summary><code>mode: standard</code> (2548 chars)</summary>

- **count**: 1

## visits (1)

### visits 1

- **Csn**: CSN-HOMER-001
- **CsnForECheckIn**: CSN-HOMER-001
- **Id**: VISIT-HOMER-001
- **ReferenceID**: (empty)
- **Instant**: /Date(1776258000000)/
- **instantISO**: 2026-04-15T13:00:00.000Z
- **PrimaryDate**: 04/15/2026 09:00:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Annual Physical
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (none)
- **SurgeryTimeOfDay**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: (none)
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: scheduled
- **ConfirmationStatus**: 0
- **ArrivalStatus**: 0
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: (none)
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: true
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: (none)
- **IsVisitAmbulatory**: (none)
- **CanReschedule**: true
- **CanDirectlyCancel**: true
- **bucket**: later

</details>

<details>
<summary><code>mode: concise</code> (675 chars)</summary>

- **count**: 1

## visits (1)

### visits 1

- **Csn**: CSN-HOMER-001
- **PrimaryDate**: 04/15/2026 09:00:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Annual Physical
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: scheduled
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: true
- **CanReschedule**: true
- **CanDirectlyCancel**: true
- **bucket**: later

</details>

<details>
<summary><code>mode: json</code> (2029 chars)</summary>

```json
{
  "count": 1,
  "visits": [
    {
      "Csn": "CSN-HOMER-001",
      "CsnForECheckIn": "CSN-HOMER-001",
      "Id": "VISIT-HOMER-001",
      "ReferenceID": "",
      "Instant": "/Date(1776258000000)/",
      "instantISO": "2026-04-15T13:00:00.000Z",
      "PrimaryDate": "04/15/2026 09:00:00 AM",
      "TimeZone": "America/New_York",
      "IsTimeToBeDetermined": false,
      "IsHideVisitTime": false,
      "DurationInMinutes": null,
      "HasDuration": false,
      "ArrivalTime": null,
      "EarlyArrivalReason": null,
      "AdmissionDateRange": null,
      "DischargeDate": null,
      "RescheduledDatString": null,
      "VisitTypeName": "Annual Physical",
      "IsUsingFallbackVisitTypeName": false,
      "EncounterType": 0,
      "EncounterIsSurgery": false,
      "EncounterIsEDVisit": false,
      "IsPreadmission": false,
      "IsHovPreadmission": false,
      "IsResidentialMed": false,
      "ChiefComplaint": "",
      "Diagnoses": [],
      "SurgicalProcedures": [],
      "Cases": [],
      "ComponentVisits": [],
      "HasComponentVisits": false,
      "PatientNextStepInstructions": "",
      "EpisodeDetails": {
        "GestationalAge": null
      },
      "SurgeryTimeOfDay": null,
      "PrimaryProviderName": "Julius Hibbert, MD",
      "PrimaryProvider": {
        "Name": "Julius Hibbert, MD"
      },
      "Providers": [
        {
          "Name": "Julius Hibbert, MD",
          "Department": {
            "Name": "",
            "Address": [],
            "PhoneNumber": ""
          }
        }
      ],
      "OtherProviders": [],
      "GuestPatientFirstName": null,
      "PrimaryDepartment": {
        "Name": "Springfield General Hospital",
        "Address": [
          "123 Main Street",
          "Springfield, NT 49007"
        ],
        "PhoneNumber": "555-0100",
        "Specialty": {
          "Title": ""
        },
        "Instructions": [],
        "ArrivalLocation": "",
        "TimeZone": "America/New_York"
      },
      "PreadmissionLocation": null,
      "organizationName": "",
      "IsCanceled": false,
      "IsNoShow": false,
      "LeftWithoutSeen": false,
      "InProgress": false,
      "IsArrived": null,
      "IsConfirmed": false,
      "IsCancelRequestSent": false,
      "status": "scheduled",
      "ConfirmationStatus": 0,
      "ArrivalStatus": 0,
      "Telemedicine": null,
      "TelehealthMode": 0,
      "EVisit": null,
      "IsInHomeVisit": false,
      "Copay": null,
      "HasPaymentInfo": false,
      "IsFullyPaid": false,
      "IsClinicalNoteAvailable": false,
      "IsNotesOnly": null,
      "IsClinicalInformationAvailable": false,
      "IsVisitSummaryEnabled": true,
      "HasDownloadSummaryLink": false,
      "IsNotViewed": null,
      "IsVisitAmbulatory": null,
      "CanReschedule": true,
      "CanDirectlyCancel": true,
      "bucket": "later"
    }
  ]
}
```

</details>

---

### `get_past_visits`

Every past visit MyChart holds, newest first. `hasOlderVisits` says whether the page cap stopped the walk before the end.

<details>
<summary><code>mode: raw</code> (145519 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/Visits/VisitsList",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\" dir=\"ltr\">\n<head>\n  <title>MyChart</title>\n  <meta http-equiv=\"content-type\" content=\"text/html; charset=utf-8\" />\n</head>\n<body>\n  <div class='hidden' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <div></div>\n</body>\n</html>",
      "purpose": "token"
    },
    {
      "path": "/Visits/VisitsList/LoadPast?loadpast=1&searchString=&oldestRenderedDate=1970-01-01T00:00:00.000Z&ComponentNumber=7",
      "method": "POST",
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "ViewBagProperties": {
          "LoadingOrgNames": "",
          "ErrorOrgNames": "",
          "ManualOrgNames": ""
        },
        "SerializedIndex": "10",
        "List": {
          "ORG-SPRINGFIELD": {
            "ViewbagProperties": {},
            "Organization": {
              "OrganizationId": "ORG-SPRINGFIELD",
              "OrganizationIdentifier": null,
              "RelatedOrganizations": null,
              "HasChildOrgs": false,
              "CELocationId": null,
              "CELocationHSI": null,
              "WebsiteName": null,
              "OrganizationName": "Springfield General Hospital",
              "MyChartAppName": null,
              "SsnLabel": null,
              "IsLocal": true,
              "LogoUrl": "",
              "TermsAndConditionsUrl": null,
              "ProxyTermsAndConditionsUrl": null,
              "Address": [],
              "DisplayAddress": null,
              "DiscreteAddress": {
                "StreetAddress": [],
                "City": "",
                "State": "",
                "StateName": "",
                "Zip": "",
                "Country": ""
              },
              "ContactInformation": null,
              "UrlList": null,
              "IsSSO": false,
              "IncompleteH2GSetup": false,
              "LastEncounterInfo": null,
              "IsGeneric": false,
              "PayerOrgDetails": {
                "OrganizationId": null,
                "IsPayerOnly": false,
                "IsPayvider": false,
                "IsPayer": false,
                "IsPayerLicensedForMyChart": false,
                "PayerChildWebsiteName": null,
                "PayerDXO": null,
                "PayerCvgLogo": null,
                "PayerCvgLogoMagicId": null,
                "PayerCvgToken": null,
                "PayerCvgName": null
              },
              "IsMyChartCentral": false,
              "IsSameOrganization": false
            },
            "List": [
              {
                "HasPaymentFeature": true,
                "HasQuestionnaireFeature": false,
                "HasNewPvdFeature": false,
                "IsNotViewed": false,
                "IsViewStatusVisible": false,
                "IsClinicalNoteAvailable": true,
                "IsNotesOnly": false,
                "IsVisitAmbulatory": false,
                "FeedbackQnrIDs": [],
                "IsAmbPastVisitDetailsEnabled": false,
                "IsAllIPSecurityPointsDisabled": false,
                "IsIPPastVisitDetailsEnabled": false,
                "IsPastVisitDetailsEnabled": false,
                "ShowVisitDetails": false,
                "PrimaryDate": "01/10/2026 09:00:00 AM",
                "CsnForECheckIn": "CSN-HOMER-002",
                "UnverifiedProxyJumpUrl": null,
                "RescheduledDatString": null,
                "IsNoShow": false,
                "LeftWithoutSeen": false,
                "DischargeDate": null,
                "HasDownloadSummaryLink": true,
                "HasTransmitSummaryLink": true,
                "CanRedirectToApptDetails": true,
                "PastVisitBucket": null,
                "IsClinicalInformationAvailable": true,
                "OwnedBy": 0,
                "AdmissionDateRange": null,
                "IsApptDetailsEnabled": true,
                "IsRequestCancelEnabled": false,
                "IsDirectCancelEnabled": false,
                "IsRescheduleEnabled": false,
                "IsCopayEnabled": false,
                "IsVisitSummaryEnabled": true,
                "IsDownloadSummaryEnabled": true,
                "IsTransmitCEEnabled": true,
                "IsTransmitDirectEnabled": false,
                "IsDischargeInstrEnabled": true,
                "IsPatHandoutsEnabled": false,
                "IsIPReviewEnabled": false,
                "IsDischargeSummaryEnabled": true,
                "IsProviderLinkEnabled": true,
                "IsPreadmissionEnabled": false,
                "IsEcheckInCompleted": false,
                "Csn": "CSN-HOMER-002",
                "Id": "VISIT-HOMER-002",
                "ReferenceID": "",
                "OrganizationLinks": [],
                "PrimaryOrganizationLink": null,
                "Organization": {
                  "OrganizationId": "ORG-SPRINGFIELD",
                  "OrganizationIdentifier": null,
                  "RelatedOrganizations": null,
                  "HasChildOrgs": false,
                  "CELocationId": null,
                  "CELocationHSI": null,
                  "WebsiteName": null,
                  "OrganizationName": "",
                  "MyChartAppName": null,
                  "SsnLabel": null,
                  "IsLocal": false,
                  "LogoUrl": "",
                  "TermsAndConditionsUrl": null,
                  "ProxyTermsAndConditionsUrl": null,
                  "Address": [],
                  "DisplayAddress": null,
                  "DiscreteAddress": {
                    "StreetAddress": [],
                    "City": "",
                    "State": "",
                    "StateName": "",
                    "Zip": "",
                    "Country": ""
                  },
                  "ContactInformation": null,
                  "UrlList": null,
                  "IsSSO": false,
                  "IncompleteH2GSetup": false,
                  "LastEncounterInfo": null,
                  "IsGeneric": false,
                  "PayerOrgDetails": {
                    "OrganizationId": null,
                    "IsPayerOnly": false,
                    "IsPayvider": false,
                    "IsPayer": false,
                    "IsPayerLicensedForMyChart": false,
                    "PayerChildWebsiteName": null,
                    "PayerDXO": null,
                    "PayerCvgLogo": null,
                    "PayerCvgLogoMagicId": null,
                    "PayerCvgToken": null,
                    "PayerCvgName": null
                  },
                  "IsMyChartCentral": false,
                  "IsSameOrganization": false
                },
                "EncodedOrgID": null,
                "Month": 1,
                "DateOfMonth": "10",
                "Year": "2026",
                "IsLocal": false,
                "IsNonEpic": false,
                "IsSingleProvider": true,
                "Telemedicine": null,
                "EVisit": null,
                "CanShowTelemedicine": false,
                "Dat": "67580",
                "Date": "Saturday January 10, 2026",
                "Time": "9:00 AM",
                "IsClientTime": false,
                "ClientTimeZoneMarker": "",
                "EncounterType": 0,
                "VisitTypeName": "Annual Physical",
                "Instant": "/Date(1768053600000)/",
                "ArrivalTime": null,
                "CanShowArrivalTime": false,
                "EarlyArrivalReason": null,
                "DurationInMinutes": null,
                "HasDuration": false,
                "Copay": null,
                "CanShowPayments": false,
                "ShortDate": "1/10/2026",
                "IsTimeToBeDetermined": false,
                "IsHideVisitTime": false,
                "CanShowAppointmentTime": true,
                "TimeZone": "America/New_York",
                "Providers": [
                  {
                    "EncryptedId": "PROV-HIBBERT",
                    "Name": "Julius Hibbert, MD",
                    "Type": 0,
                    "PhotoUrl": "",
                    "PhotoLink": null,
                    "WebPageUrl": "",
                    "HasPhotoOnBlob": false,
                    "PhotoBlobToken": "",
                    "IsPerson": true,
                    "Department": {
                      "Id": "",
                      "Name": "",
                      "Address": [],
                      "HasAddress": false,
                      "PhoneNumber": "",
                      "Instructions": [],
                      "ShouldShowInstructions": false,
                      "TimeZone": "",
                      "ArrivalLocation": "",
                      "Specialty": {
                        "Value": "",
                        "Title": "",
                        "TitleUtf8": null,
                        "Abbreviation": ""
                      },
                      "CanShowDrivingDirections": false,
                      "IsPreadmissionLocation": false
                    },
                    "PhotoClass": ""
                  }
                ],
                "OtherProviders": [],
                "NumberOfOthers": 0,
                "PrimaryProvider": {
                  "EncryptedId": "PROV-HIBBERT",
                  "Name": "Julius Hibbert, MD",
                  "Type": 0,
                  "PhotoUrl": "",
                  "PhotoLink": null,
                  "WebPageUrl": "",
                  "HasPhotoOnBlob": false,
                  "PhotoBlobToken": "",
                  "IsPerson": true,
                  "Department": {
                    "Id": "",
                    "Name": "",
                    "Address": [],
                    "HasAddress": false,
                    "PhoneNumber": "",
                    "Instructions": [],
                    "ShouldShowInstructions": false,
                    "TimeZone": "",
                    "ArrivalLocation": "",
                    "Specialty": {
                      "Value": "",
                      "Title": "",
                      "TitleUtf8": null,
                      "Abbreviation": ""
                    },
                    "CanShowDrivingDirections": false,
                    "IsPreadmissionLocation": false
                  },
                  "PhotoClass": ""
                },
                "PrimaryProviderName": "Julius Hibbert, MD",
                "PrimaryDepartment": {
                  "Id": "DEP-SGH-PRIMARY",
                  "Name": "Springfield General Hospital",
                  "Address": [
                    "123 Main Street",
                    "Springfield, NT 49007"
                  ],
                  "HasAddress": true,
                  "PhoneNumber": "555-0100",
                  "Instructions": [],
                  "ShouldShowInstructions": false,
                  "TimeZone": "America/New_York",
                  "ArrivalLocation": "",
                  "Specialty": {
                    "Value": "",
                    "Title": "",

… (truncated; 261835 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (53629 chars)</summary>

- **count**: 22
- **hasOlderVisits**: false

## visits (22)

### visits 1

- **Csn**: CSN-HOMER-002
- **CsnForECheckIn**: CSN-HOMER-002
- **Id**: VISIT-HOMER-002
- **ReferenceID**: (empty)
- **Instant**: /Date(1768053600000)/
- **instantISO**: 2026-01-10T14:00:00.000Z
- **PrimaryDate**: 01/10/2026 09:00:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Annual Physical
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: true
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: true
- **IsVisitSummaryEnabled**: true
- **HasDownloadSummaryLink**: true
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 2

- **Csn**: CSN-HOMER-003
- **CsnForECheckIn**: CSN-HOMER-003
- **Id**: VISIT-HOMER-003
- **ReferenceID**: (empty)
- **Instant**: /Date(1763667000000)/
- **instantISO**: 2025-11-20T19:30:00.000Z
- **PrimaryDate**: 11/20/2025 02:30:00 PM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: ER Visit - Donut Incident
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: true
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Nick Riviera, MD

#### PrimaryProvider

- **Name**: Nick Riviera, MD

#### Providers (1)

##### Providers 1

- **Name**: Nick Riviera, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital ER
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: true
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: true
- **IsVisitSummaryEnabled**: true
- **HasDownloadSummaryLink**: true
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 3

- **Csn**: CSN-HOMER-004
- **CsnForECheckIn**: CSN-HOMER-004
- **Id**: VISIT-HOMER-004
- **ReferenceID**: (empty)
- **Instant**: /Date(1754402400000)/
- **instantISO**: 2025-08-05T14:00:00.000Z
- **PrimaryDate**: 08/05/2025 10:00:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Radiation Screening
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield Nuclear Power Plant Health Center
- **Address**: 100 Industrial Way, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: true
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: true
- **IsVisitSummaryEnabled**: true
- **HasDownloadSummaryLink**: true
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 4

- **Csn**: CSN-HOMER-005
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-005
- **ReferenceID**: (empty)
- **Instant**: /Date(1749992400000)/
- **instantISO**: 2025-06-15T13:00:00.000Z
- **PrimaryDate**: 06/15/2025 09:00:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Office Visit
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 5

- **Csn**: CSN-HOMER-006
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-006
- **ReferenceID**: (empty)
- **Instant**: /Date(1743607800000)/
- **instantISO**: 2025-04-02T15:30:00.000Z
- **PrimaryDate**: 04/02/2025 11:30:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Telephone
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 6

- **Csn**: CSN-HOMER-007
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-007
- **ReferenceID**: (empty)
- **Instant**: /Date(1739905200000)/
- **instantISO**: 2025-02-18T19:00:00.000Z
- **PrimaryDate**: 02/18/2025 02:00:00 PM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Office Visit
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Nick Riviera, MD

#### PrimaryProvider

- **Name**: Nick Riviera, MD

#### Providers (1)

##### Providers 1

- **Name**: Nick Riviera, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 7

- **Csn**: CSN-HOMER-008
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-008
- **ReferenceID**: (empty)
- **Instant**: /Date(1733411700000)/
- **instantISO**: 2024-12-05T15:15:00.000Z
- **PrimaryDate**: 12/05/2024 10:15:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Lab Work
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 8

- **Csn**: CSN-HOMER-009
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-009
- **ReferenceID**: (empty)
- **Instant**: /Date(1731444300000)/
- **instantISO**: 2024-11-12T20:45:00.000Z
- **PrimaryDate**: 11/12/2024 03:45:00 PM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Office Visit
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 9

- **Csn**: CSN-HOMER-010
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-010
- **ReferenceID**: (empty)
- **Instant**: /Date(1727785800000)/
- **instantISO**: 2024-10-01T12:30:00.000Z
- **PrimaryDate**: 10/01/2024 08:30:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Procedure
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Nick Riviera, MD

#### PrimaryProvider

- **Name**: Nick Riviera, MD

#### Providers (1)

##### Providers 1

- **Name**: Nick Riviera, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 10

- **Csn**: CSN-HOMER-011
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-011
- **ReferenceID**: (empty)
- **Instant**: /Date(1726419600000)/
- **instantISO**: 2024-09-15T17:00:00.000Z
- **PrimaryDate**: 09/15/2024 01:00:00 PM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Office Visit
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 11

- **Csn**: CSN-HOMER-012
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-012
- **ReferenceID**: (empty)
- **Instant**: /Date(1724161500000)/
- **instantISO**: 2024-08-20T13:45:00.000Z
- **PrimaryDate**: 08/20/2024 09:45:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Telephone
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 12

- **Csn**: CSN-HOMER-013
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-013
- **ReferenceID**: (empty)
- **Instant**: /Date(1720627200000)/
- **instantISO**: 2024-07-10T16:00:00.000Z
- **PrimaryDate**: 07/10/2024 12:00:00 PM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Office Visit
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 13

- **Csn**: CSN-HOMER-014
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-014
- **ReferenceID**: (empty)
- **Instant**: /Date(1716388200000)/
- **instantISO**: 2024-05-22T14:30:00.000Z
- **PrimaryDate**: 05/22/2024 10:30:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Office Visit
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 14

- **Csn**: CSN-HOMER-015
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-015
- **ReferenceID**: (empty)
- **Instant**: /Date(1710422100000)/
- **instantISO**: 2024-03-14T13:15:00.000Z
- **PrimaryDate**: 03/14/2024 09:15:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Procedure
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Nick Riviera, MD

#### PrimaryProvider

- **Name**: Nick Riviera, MD

#### Providers (1)

##### Providers 1

- **Name**: Nick Riviera, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 15

- **Csn**: CSN-HOMER-016
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-016
- **ReferenceID**: (empty)
- **Instant**: /Date(1706643900000)/
- **instantISO**: 2024-01-30T19:45:00.000Z
- **PrimaryDate**: 01/30/2024 02:45:00 PM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Telephone
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 16

- **Csn**: CSN-HOMER-017
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-017
- **ReferenceID**: (empty)
- **Instant**: /Date(1699459200000)/
- **instantISO**: 2023-11-08T16:00:00.000Z
- **PrimaryDate**: 11/08/2023 11:00:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Office Visit
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 17

- **Csn**: CSN-HOMER-018
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-018
- **ReferenceID**: (empty)
- **Instant**: /Date(1695127500000)/
- **instantISO**: 2023-09-19T12:45:00.000Z
- **PrimaryDate**: 09/19/2023 08:45:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Lab Work
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 18

- **Csn**: CSN-HOMER-019
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-019
- **ReferenceID**: (empty)
- **Instant**: /Date(1688664600000)/
- **instantISO**: 2023-07-06T17:30:00.000Z
- **PrimaryDate**: 07/06/2023 01:30:00 PM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Office Visit
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Nick Riviera, MD

#### PrimaryProvider

- **Name**: Nick Riviera, MD

#### Providers (1)

##### Providers 1

- **Name**: Nick Riviera, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 19

- **Csn**: CSN-HOMER-020
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-020
- **ReferenceID**: (empty)
- **Instant**: /Date(1682431200000)/
- **instantISO**: 2023-04-25T14:00:00.000Z
- **PrimaryDate**: 04/25/2023 10:00:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Office Visit
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 20

- **Csn**: CSN-HOMER-021
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-021
- **ReferenceID**: (empty)
- **Instant**: /Date(1676146500000)/
- **instantISO**: 2023-02-11T20:15:00.000Z
- **PrimaryDate**: 02/11/2023 03:15:00 PM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Telephone
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 21

- **Csn**: CSN-HOMER-022
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-022
- **ReferenceID**: (empty)
- **Instant**: /Date(1669991400000)/
- **instantISO**: 2022-12-02T14:30:00.000Z
- **PrimaryDate**: 12/02/2022 09:30:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Office Visit
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

### visits 22

- **Csn**: CSN-HOMER-023
- **CsnForECheckIn**: (empty)
- **Id**: VISIT-CSN-HOMER-023
- **ReferenceID**: (empty)
- **Instant**: /Date(1660578300000)/
- **instantISO**: 2022-08-15T15:45:00.000Z
- **PrimaryDate**: 08/15/2022 11:45:00 AM
- **TimeZone**: America/New_York
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **DurationInMinutes**: (none)
- **HasDuration**: false
- **ArrivalTime**: (none)
- **EarlyArrivalReason**: (none)
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **RescheduledDatString**: (none)
- **VisitTypeName**: Annual Physical
- **IsUsingFallbackVisitTypeName**: false
- **EncounterType**: 0
- **EncounterIsSurgery**: false
- **EncounterIsEDVisit**: false
- **IsPreadmission**: false
- **IsHovPreadmission**: false
- **IsResidentialMed**: false
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **Cases**: (none)
- **ComponentVisits**: (none)
- **HasComponentVisits**: false
- **PatientNextStepInstructions**: (empty)

#### EpisodeDetails

- **GestationalAge**: (empty)
- **SurgeryTimeOfDay**: 0
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryProvider

- **Name**: Julius Hibbert, MD

#### Providers (1)

##### Providers 1

- **Name**: Julius Hibbert, MD

###### Department

- **Name**: (empty)
- **Address**: (none)
- **PhoneNumber**: (empty)

- **OtherProviders**: (none)
- **GuestPatientFirstName**: (none)

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **Address**: 123 Main Street, Springfield, NT 49007
- **PhoneNumber**: 555-0100

##### Specialty

- **Title**: (empty)
- **Instructions**: (none)
- **ArrivalLocation**: (empty)
- **TimeZone**: America/New_York
- **PreadmissionLocation**: (none)
- **organizationName**: (empty)
- **IsCanceled**: false
- **IsNoShow**: false
- **LeftWithoutSeen**: false
- **InProgress**: false
- **IsArrived**: false
- **IsConfirmed**: false
- **IsCancelRequestSent**: false
- **status**: completed
- **ConfirmationStatus**: 0
- **ArrivalStatus**: (none)
- **Telemedicine**: (none)
- **TelehealthMode**: 0
- **EVisit**: (none)
- **IsInHomeVisit**: false
- **Copay**: (none)
- **HasPaymentInfo**: false
- **IsFullyPaid**: false
- **IsClinicalNoteAvailable**: false
- **IsNotesOnly**: false
- **IsClinicalInformationAvailable**: false
- **IsVisitSummaryEnabled**: false
- **HasDownloadSummaryLink**: false
- **IsNotViewed**: false
- **IsVisitAmbulatory**: false

</details>

<details>
<summary><code>mode: concise</code> (12551 chars)</summary>

- **count**: 22
- **hasOlderVisits**: false

## visits (22)

### visits 1

- **Csn**: CSN-HOMER-002
- **PrimaryDate**: 01/10/2026 09:00:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Annual Physical
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: true
- **IsVisitSummaryEnabled**: true

### visits 2

- **Csn**: CSN-HOMER-003
- **PrimaryDate**: 11/20/2025 02:30:00 PM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: ER Visit - Donut Incident
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Nick Riviera, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital ER
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: true
- **IsVisitSummaryEnabled**: true

### visits 3

- **Csn**: CSN-HOMER-004
- **PrimaryDate**: 08/05/2025 10:00:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Radiation Screening
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield Nuclear Power Plant Health Center
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: true
- **IsVisitSummaryEnabled**: true

### visits 4

- **Csn**: CSN-HOMER-005
- **PrimaryDate**: 06/15/2025 09:00:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Office Visit
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 5

- **Csn**: CSN-HOMER-006
- **PrimaryDate**: 04/02/2025 11:30:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Telephone
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 6

- **Csn**: CSN-HOMER-007
- **PrimaryDate**: 02/18/2025 02:00:00 PM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Office Visit
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Nick Riviera, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 7

- **Csn**: CSN-HOMER-008
- **PrimaryDate**: 12/05/2024 10:15:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Lab Work
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 8

- **Csn**: CSN-HOMER-009
- **PrimaryDate**: 11/12/2024 03:45:00 PM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Office Visit
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 9

- **Csn**: CSN-HOMER-010
- **PrimaryDate**: 10/01/2024 08:30:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Procedure
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Nick Riviera, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 10

- **Csn**: CSN-HOMER-011
- **PrimaryDate**: 09/15/2024 01:00:00 PM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Office Visit
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 11

- **Csn**: CSN-HOMER-012
- **PrimaryDate**: 08/20/2024 09:45:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Telephone
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 12

- **Csn**: CSN-HOMER-013
- **PrimaryDate**: 07/10/2024 12:00:00 PM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Office Visit
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 13

- **Csn**: CSN-HOMER-014
- **PrimaryDate**: 05/22/2024 10:30:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Office Visit
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 14

- **Csn**: CSN-HOMER-015
- **PrimaryDate**: 03/14/2024 09:15:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Procedure
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Nick Riviera, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 15

- **Csn**: CSN-HOMER-016
- **PrimaryDate**: 01/30/2024 02:45:00 PM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Telephone
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 16

- **Csn**: CSN-HOMER-017
- **PrimaryDate**: 11/08/2023 11:00:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Office Visit
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 17

- **Csn**: CSN-HOMER-018
- **PrimaryDate**: 09/19/2023 08:45:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Lab Work
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 18

- **Csn**: CSN-HOMER-019
- **PrimaryDate**: 07/06/2023 01:30:00 PM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Office Visit
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Nick Riviera, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 19

- **Csn**: CSN-HOMER-020
- **PrimaryDate**: 04/25/2023 10:00:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Office Visit
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 20

- **Csn**: CSN-HOMER-021
- **PrimaryDate**: 02/11/2023 03:15:00 PM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Telephone
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 21

- **Csn**: CSN-HOMER-022
- **PrimaryDate**: 12/02/2022 09:30:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Office Visit
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

### visits 22

- **Csn**: CSN-HOMER-023
- **PrimaryDate**: 08/15/2022 11:45:00 AM
- **IsTimeToBeDetermined**: false
- **IsHideVisitTime**: false
- **AdmissionDateRange**: (none)
- **DischargeDate**: (none)
- **VisitTypeName**: Annual Physical
- **ChiefComplaint**: (empty)
- **Diagnoses**: (none)
- **SurgicalProcedures**: (none)
- **PrimaryProviderName**: Julius Hibbert, MD

#### PrimaryDepartment

- **Name**: Springfield General Hospital
- **organizationName**: (empty)
- **status**: completed
- **IsClinicalNoteAvailable**: false
- **IsVisitSummaryEnabled**: false

</details>

<details>
<summary><code>mode: json</code> (42623 chars)</summary>

```json
{
  "count": 22,
  "hasOlderVisits": false,
  "visits": [
    {
      "Csn": "CSN-HOMER-002",
      "CsnForECheckIn": "CSN-HOMER-002",
      "Id": "VISIT-HOMER-002",
      "ReferenceID": "",
      "Instant": "/Date(1768053600000)/",
      "instantISO": "2026-01-10T14:00:00.000Z",
      "PrimaryDate": "01/10/2026 09:00:00 AM",
      "TimeZone": "America/New_York",
      "IsTimeToBeDetermined": false,
      "IsHideVisitTime": false,
      "DurationInMinutes": null,
      "HasDuration": false,
      "ArrivalTime": null,
      "EarlyArrivalReason": null,
      "AdmissionDateRange": null,
      "DischargeDate": null,
      "RescheduledDatString": null,
      "VisitTypeName": "Annual Physical",
      "IsUsingFallbackVisitTypeName": false,
      "EncounterType": 0,
      "EncounterIsSurgery": false,
      "EncounterIsEDVisit": false,
      "IsPreadmission": false,
      "IsHovPreadmission": false,
      "IsResidentialMed": false,
      "ChiefComplaint": "",
      "Diagnoses": [],
      "SurgicalProcedures": [],
      "Cases": [],
      "ComponentVisits": [],
      "HasComponentVisits": false,
      "PatientNextStepInstructions": "",
      "EpisodeDetails": {
        "GestationalAge": ""
      },
      "SurgeryTimeOfDay": 0,
      "PrimaryProviderName": "Julius Hibbert, MD",
      "PrimaryProvider": {
        "Name": "Julius Hibbert, MD"
      },
      "Providers": [
        {
          "Name": "Julius Hibbert, MD",
          "Department": {
            "Name": "",
            "Address": [],
            "PhoneNumber": ""
          }
        }
      ],
      "OtherProviders": [],
      "GuestPatientFirstName": null,
      "PrimaryDepartment": {
        "Name": "Springfield General Hospital",
        "Address": [
          "123 Main Street",
          "Springfield, NT 49007"
        ],
        "PhoneNumber": "555-0100",
        "Specialty": {
          "Title": ""
        },
        "Instructions": [],
        "ArrivalLocation": "",
        "TimeZone": "America/New_York"
      },
      "PreadmissionLocation": null,
      "organizationName": "",
      "IsCanceled": false,
      "IsNoShow": false,
      "LeftWithoutSeen": false,
      "InProgress": false,
      "IsArrived": false,
      "IsConfirmed": false,
      "IsCancelRequestSent": false,
      "status": "completed",
      "ConfirmationStatus": 0,
      "ArrivalStatus": null,
      "Telemedicine": null,
      "TelehealthMode": 0,
      "EVisit": null,
      "IsInHomeVisit": false,
      "Copay": null,
      "HasPaymentInfo": false,
      "IsFullyPaid": false,
      "IsClinicalNoteAvailable": true,
      "IsNotesOnly": false,
      "IsClinicalInformationAvailable": true,
      "IsVisitSummaryEnabled": true,
      "HasDownloadSummaryLink": true,
      "IsNotViewed": false,
      "IsVisitAmbulatory": false
    },
    {
      "Csn": "CSN-HOMER-003",
      "CsnForECheckIn": "CSN-HOMER-003",
      "Id": "VISIT-HOMER-003",
      "ReferenceID": "",
      "Instant": "/Date(1763667000000)/",
      "instantISO": "2025-11-20T19:30:00.000Z",
      "PrimaryDate": "11/20/2025 02:30:00 PM",
      "TimeZone": "America/New_York",
      "IsTimeToBeDetermined": false,
      "IsHideVisitTime": false,
      "DurationInMinutes": null,
      "HasDuration": false,
      "ArrivalTime": null,
      "EarlyArrivalReason": null,
      "AdmissionDateRange": null,
      "DischargeDate": null,
      "RescheduledDatString": null,
      "VisitTypeName": "ER Visit - Donut Incident",
      "IsUsingFallbackVisitTypeName": false,
      "EncounterType": 0,
      "EncounterIsSurgery": false,
      "EncounterIsEDVisit": true,
      "IsPreadmission": false,
      "IsHovPreadmission": false,
      "IsResidentialMed": false,
      "ChiefComplaint": "",
      "Diagnoses": [],
      "SurgicalProcedures": [],
      "Cases": [],
      "ComponentVisits": [],
      "HasComponentVisits": false,
      "PatientNextStepInstructions": "",
      "EpisodeDetails": {
        "GestationalAge": ""
      },
      "SurgeryTimeOfDay": 0,
      "PrimaryProviderName": "Nick Riviera, MD",
      "PrimaryProvider": {
        "Name": "Nick Riviera, MD"
      },
      "Providers": [
        {
          "Name": "Nick Riviera, MD",
          "Department": {
            "Name": "",
            "Address": [],
            "PhoneNumber": ""
          }
        }
      ],
      "OtherProviders": [],
      "GuestPatientFirstName": null,
      "PrimaryDepartment": {
        "Name": "Springfield General Hospital ER",
        "Address": [
          "123 Main Street",
          "Springfield, NT 49007"
        ],
        "PhoneNumber": "555-0100",
        "Specialty": {
          "Title": ""
        },
        "Instructions": [],
        "ArrivalLocation": "",
        "TimeZone": "America/New_York"
      },
      "PreadmissionLocation": null,
      "organizationName": "",
      "IsCanceled": false,
      "IsNoShow": false,
      "LeftWithoutSeen": false,
      "InProgress": false,
      "IsArrived": false,
      "IsConfirmed": false,
      "IsCancelRequestSent": false,
      "status": "completed",
      "ConfirmationStatus": 0,
      "ArrivalStatus": null,
      "Telemedicine": null,
      "TelehealthMode": 0,
      "EVisit": null,
      "IsInHomeVisit": false,
      "Copay": null,
      "HasPaymentInfo": false,
      "IsFullyPaid": false,
      "IsClinicalNoteAvailable": true,
      "IsNotesOnly": false,
      "IsClinicalInformationAvailable": true,
      "IsVisitSummaryEnabled": true,
      "HasDownloadSummaryLink": true,
      "IsNotViewed": false,
      "IsVisitAmbulatory": false
    },
    {
      "Csn": "CSN-HOMER-004",
      "CsnForECheckIn": "CSN-HOMER-004",
      "Id": "VISIT-HOMER-004",
      "ReferenceID": "",
      "Instant": "/Date(1754402400000)/",
      "instantISO": "2025-08-05T14:00:00.000Z",
      "PrimaryDate": "08/05/2025 10:00:00 AM",
      "TimeZone": "America/New_York",
      "IsTimeToBeDetermined": false,
      "IsHideVisitTime": false,
      "DurationInMinutes": null,
      "HasDuration": false,
      "ArrivalTime": null,
      "EarlyArrivalReason": null,
      "AdmissionDateRange": null,
      "DischargeDate": null,
      "RescheduledDatString": null,
      "VisitTypeName": "Radiation Screening",
      "IsUsingFallbackVisitTypeName": false,
      "EncounterType": 0,
      "EncounterIsSurgery": false,
      "EncounterIsEDVisit": false,
      "IsPreadmission": false,
      "IsHovPreadmission": false,
      "IsResidentialMed": false,
      "ChiefComplaint": "",
      "Diagnoses": [],
      "SurgicalProcedures": [],
      "Cases": [],
      "ComponentVisits": [],
      "HasComponentVisits": false,
      "PatientNextStepInstructions": "",
      "EpisodeDetails": {
        "GestationalAge": ""
      },
      "SurgeryTimeOfDay": 0,
      "PrimaryProviderName": "Julius Hibbert, MD",
      "PrimaryProvider": {
        "Name": "Julius Hibbert, MD"
      },
      "Providers": [
        {
          "Name": "Julius Hibbert, MD",
          "Department": {
            "Name": "",
            "Address": [],
            "PhoneNumber": ""
          }
        }
      ],
      "OtherProviders": [],
      "GuestPatientFirstName": null,
      "PrimaryDepartment": {
        "Name": "Springfield Nuclear Power Plant Health Center",
        "Address": [
          "100 Industrial Way",
          "Springfield, NT 49007"
        ],
        "PhoneNumber": "555-0100",
        "Specialty": {
          "Title": ""
        },
        "Instructions": [],
        "ArrivalLocation": "",
        "TimeZone": "America/New_York"
      },
      "PreadmissionLocation": null,
      "organizationName": "",
      "IsCanceled": false,
      "IsNoShow": false,
      "LeftWithoutSeen": false,
      "InProgress": false,
      "IsArrived": false,
      "IsConfirmed": false,
      "IsCancelRequestSent": false,
      "status": "completed",
      "ConfirmationStatus": 0,
      "ArrivalStatus": null,
      "Telemedicine": null,
      "TelehealthMode": 0,
      "EVisit": null,
      "IsInHomeVisit": false,
      "Copay": null,
      "HasPaymentInfo": false,
      "IsFullyPaid": false,
      "IsClinicalNoteAvailable": true,
      "IsNotesOnly": false,
      "IsClinicalInformationAvailable": true,
      "IsVisitSummaryEnabled": true,
      "HasDownloadSummaryLink": true,
      "IsNotViewed": false,
      "IsVisitAmbulatory": false
    },
    {
      "Csn": "CSN-HOMER-005",
      "CsnForECheckIn": "",
      "Id": "VISIT-CSN-HOMER-005",
      "ReferenceID": "",
      "Instant": "/Date(1749992400000)/",
      "instantISO": "2025-06-15T13:00:00.000Z",
      "PrimaryDate": "06/15/2025 09:00:00 AM",
      "TimeZone": "America/New_York",
      "IsTimeToBeDetermined": false,
      "IsHideVisitTime": false,
      "DurationInMinutes": null,
      "HasDuration": false,
      "ArrivalTime": null,
      "EarlyArrivalReason": null,
      "AdmissionDateRange": null,
      "DischargeDate": null,
      "RescheduledDatString": null,
      "VisitTypeName": "Office Visit",
      "IsUsingFallbackVisitTypeName": false,
      "EncounterType": 0,
      "EncounterIsSurgery": false,
      "EncounterIsEDVisit": false,
      "IsPreadmission": false,
      "IsHovPreadmission": false,
      "IsResidentialMed": false,
      "ChiefComplaint": "",
      "Diagnoses": [],
      "SurgicalProcedures": [],
      "Cases": [],
      "ComponentVisits": [],
      "HasComponentVisits": false,
      "PatientNextStepInstructions": "",
      "EpisodeDetails": {
        "GestationalAge": ""
      },
      "SurgeryTimeOfDay": 0,
      "PrimaryProviderName": "Julius Hibbert, MD",
      "PrimaryProvider": {
        "Name": "Julius Hibbert, MD"
      },
      "Providers": [
        {
          "Name": "Julius Hibbert, MD",
          "Department": {
            "Name": "",
            "Address": [],
            "PhoneNumber": ""
          }
        }
      ],
      "OtherProviders": [],
      "GuestPatientFirstName": null,
      "PrimaryDepartment": {
        "Name": "Springfield General Hospital",
        "Address": [
          "123 Main Street",
          "Springfield, NT 49007"
        ],
        "PhoneNumber": "555-0100",
        "Specialty": {
          "Title": ""
        },
        "Instructions": [],
        "ArrivalLocation": "",
        "TimeZone": "America/New_York"
      },
      "PreadmissionLocation": null,
      "organizationName": "",
      "IsCanceled": false,
      "IsNoShow": false,
      "LeftWithoutSeen": false,
      "InProgress": false,
      "IsArrived": false,
      "IsConfirmed": false,
      "IsCancelRequestSent": false,
      "status": "completed",
      "ConfirmationStatus": 0,
      "ArrivalStatus": null,
      "Telemedicine": null,
      "TelehealthMode": 0,
      "EVisit": null,
      "IsInHomeVisit": false,
      "Copay": null,
      "HasPaymentInfo": false,
      "IsFullyPaid": false,
      "IsClinicalNoteAvailable": false,
      "IsNotesOnly": false,
      "IsClinicalInformationAvailable": false,
      "IsVisitSummaryEnabled": false,
      "HasDownloadSummaryLink": false,
      "IsNotViewed": false,
      "IsVisitAmbulatory": false
    },
    {
      "Csn": "CSN-HOMER-006",
      "CsnForECheckIn": "",
      "Id": "VISIT-CSN-HOMER-006",
      "ReferenceID": "",
      "Instant": "/Date(1743607800000)/",
      "instantISO": "2025-04-02T15:30:00.000Z",
      "PrimaryDate": "04/02/2025 11:30:00 AM",
      "TimeZone": "America/New_York",
      "IsTimeToBeDetermined": false,
      "IsHideVisitTime": false,
      "DurationInMinutes": null,
      "HasDuration": false,
      "ArrivalTime": null,
      "EarlyArrivalReason": null,
      "AdmissionDateRange": null,
      "DischargeDate": null,
      "RescheduledDatString": null,
      "VisitTypeName": "Telephone",
      "IsUsingFallbackVisitTypeName": false,
      "EncounterType": 0,
      "EncounterIsSurgery": false,
      "EncounterIsEDVisit": false,
      "IsPreadmission": false,
      "IsHovPreadmission": false,
      "IsResidentialMed": false,
      "ChiefComplaint": "",
      "Diagnoses": [],
      "SurgicalProced
… (truncated; 48305 more characters)
```

</details>

---

### `get_visit_notes`

List the clinical notes (operative, progress, anesthesia, …) attached to a past visit. Returns lrpID and, per note, hnoID and hnoDAT — pass those to get_note_content.

Arguments: ```json
{"csn":"CSN-HOMER-002"}
```

<details>
<summary><code>mode: raw</code> (353 chars)</summary>

```json
{
  "lrpID": "LRP-HOMER-002",
  "depPhoneNumber": "555-0100",
  "isAtLeastOneNoteSensitive": false,
  "noteList": [
    {
      "hnoID": "HNO-HOMER-002-A",
      "hnoDAT": "67800",
      "displayName": "Progress Note",
      "iso": "2026-01-10T09:30:00Z",
      "isAddendum": false,
      "provider": {
        "name": "Julius Hibbert, MD",
        "hasPhotoOnBlob": false,
        "magicID": "PROV-HIBBERT"
      },
      "isNoteSensitive": false,
      "attachments": []
    }
  ]
}
```

</details>

<details>
<summary><code>mode: standard</code> (424 chars)</summary>

- **csn**: CSN-HOMER-002
- **lrpID**: LRP-HOMER-002
- **depPhoneNumber**: 555-0100
- **isAtLeastOneNoteSensitive**: false

## noteList (1)

### noteList 1

- **hnoID**: HNO-HOMER-002-A
- **hnoDAT**: 67800
- **displayName**: Progress Note
- **iso**: 2026-01-10T09:30:00Z

#### provider

- **name**: Julius Hibbert, MD
- **magicID**: PROV-HIBBERT
- **isAddendum**: false
- **isNoteSensitive**: false
- **attachments**: (none)

</details>

<details>
<summary><code>mode: concise</code> (247 chars)</summary>

- **csn**: CSN-HOMER-002
- **lrpID**: LRP-HOMER-002

## noteList (1)

### noteList 1

- **hnoID**: HNO-HOMER-002-A
- **hnoDAT**: 67800
- **displayName**: Progress Note
- **iso**: 2026-01-10T09:30:00Z

#### provider

- **name**: Julius Hibbert, MD

</details>

<details>
<summary><code>mode: json</code> (352 chars)</summary>

```json
{
  "csn": "CSN-HOMER-002",
  "lrpID": "LRP-HOMER-002",
  "depPhoneNumber": "555-0100",
  "isAtLeastOneNoteSensitive": false,
  "noteList": [
    {
      "hnoID": "HNO-HOMER-002-A",
      "hnoDAT": "67800",
      "displayName": "Progress Note",
      "iso": "2026-01-10T09:30:00Z",
      "provider": {
        "name": "Julius Hibbert, MD",
        "magicID": "PROV-HIBBERT"
      },
      "isAddendum": false,
      "isNoteSensitive": false,
      "attachments": []
    }
  ]
}
```

</details>

---

### `get_note_content`

Fetch the rendered content of a single clinical note listed by get_visit_notes.

Arguments: ```json
{"csn":"CSN-HOMER-002","lrp_id":"LRP-HOMER-002","hno_id":"HNO-HOMER-002-A","hno_dat":"67800"}
```

<details>
<summary><code>mode: raw</code> (2714 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/report-content/LoadReportContent",
      "method": "POST",
      "requestBody": {
        "reportMnemonic": "OPEN_NOTES",
        "reportID": "LRP-HOMER-002",
        "contextID": "HNO-HOMER-002-A",
        "contextDAT": "67800",
        "contextINI": "HNO",
        "csn": "CSN-HOMER-002",
        "isFullReportPage": false,
        "uniqueClass": "EID-1",
        "nonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "reportContent": "<div class=\"note-body\"><h3>Progress Note - Annual Physical</h3><p><strong>Patient:</strong> Homer J. Simpson, age 69</p><p><strong>Provider:</strong> Julius Hibbert, MD</p><p><strong>Subjective:</strong> Patient reports overall feeling well. No acute complaints. Continues to work at Springfield Nuclear Power Plant.</p><p><strong>Objective:</strong> BP 145/95, HR 88, BMI 35.3 (obese).</p><p><strong>Assessment:</strong> Obesity. Hypertension, not at goal. Hypercholesterolemia.</p><p><strong>Plan:</strong> Reinforce dietary counseling. Continue current medications. Return in 3 months for re-evaluation.</p></div>",
        "reportCss": "",
        "baseFontSize": 0,
        "stylesheets": []
      }
    },
    {
      "path": "/api/visit-notes/GetVisitNotes",
      "method": "POST",
      "requestBody": {
        "CSN": "CSN-HOMER-002",
        "FromPvdPage": true
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "lrpID": "LRP-HOMER-002",
        "depPhoneNumber": "555-0100",
        "isAtLeastOneNoteSensitive": false,
        "noteList": [
          {
            "hnoID": "HNO-HOMER-002-A",
            "hnoDAT": "67800",
            "displayName": "Progress Note",
            "iso": "2026-01-10T09:30:00Z",
            "isAddendum": false,
            "provider": {
              "name": "Julius Hibbert, MD",
              "hasPhotoOnBlob": false,
              "magicID": "PROV-HIBBERT"
            },
            "isNoteSensitive": false,
            "attachments": []
          }
        ]
      }
    },
    {
      "path": "/Visits/VisitsList",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\" dir=\"ltr\">\n<head>\n  <title>MyChart</title>\n  <meta http-equiv=\"content-type\" content=\"text/html; charset=utf-8\" />\n</head>\n<body>\n  <div class='hidden' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <div></div>\n</body>\n</html>",
      "purpose": "token"
    }
  ]
}
```

</details>

<details>
<summary><code>mode: standard</code> (497 chars)</summary>

- **reportContentText**:

Progress Note - Annual Physical  
  
Patient: Homer J. Simpson, age 69  
  
Provider: Julius Hibbert, MD  
  
Subjective: Patient reports overall feeling well. No acute complaints. Continues to work at Springfield Nuclear Power Plant.  
  
Objective: BP 145/95, HR 88, BMI 35.3 (obese).  
  
Assessment: Obesity. Hypertension, not at goal. Hypercholesterolemia.  
  
Plan: Reinforce dietary counseling. Continue current medications. Return in 3 months for re-evaluation.

</details>

<details>
<summary><code>mode: concise</code> (497 chars)</summary>

- **reportContentText**:

Progress Note - Annual Physical  
  
Patient: Homer J. Simpson, age 69  
  
Provider: Julius Hibbert, MD  
  
Subjective: Patient reports overall feeling well. No acute complaints. Continues to work at Springfield Nuclear Power Plant.  
  
Objective: BP 145/95, HR 88, BMI 35.3 (obese).  
  
Assessment: Obesity. Hypertension, not at goal. Hypercholesterolemia.  
  
Plan: Reinforce dietary counseling. Continue current medications. Return in 3 months for re-evaluation.

</details>

<details>
<summary><code>mode: json</code> (482 chars)</summary>

```json
{
  "reportContentText": "Progress Note - Annual Physical\n\nPatient: Homer J. Simpson, age 69\n\nProvider: Julius Hibbert, MD\n\nSubjective: Patient reports overall feeling well. No acute complaints. Continues to work at Springfield Nuclear Power Plant.\n\nObjective: BP 145/95, HR 88, BMI 35.3 (obese).\n\nAssessment: Obesity. Hypertension, not at goal. Hypercholesterolemia.\n\nPlan: Reinforce dietary counseling. Continue current medications. Return in 3 months for re-evaluation."
}
```

</details>

---

### `get_visit_avs`

The After Visit Summary for a past visit.

Arguments: ```json
{"csn":"CSN-HOMER-002"}
```

<details>
<summary><code>mode: raw</code> (712 chars)</summary>

```json
{
  "reportContent": "<div class=\"avs-body\"><h2>After Visit Summary</h2><p><strong>Patient:</strong> Homer J. Simpson</p><p><strong>Visit Date:</strong> January 10, 2026</p><p><strong>Provider:</strong> Julius Hibbert, MD</p><p><strong>Reason for Visit:</strong> Annual Physical</p><h3>What we discussed today</h3><ul><li>Weight management - referred to dietitian</li><li>Blood pressure not at goal - continue current medications</li><li>Lipid panel results - reviewed</li></ul><h3>Medications</h3><ul><li>Lisinopril 10mg daily</li><li>Atorvastatin 20mg daily</li></ul><h3>Next Steps</h3><p>Follow up in 3 months. Schedule lipid panel before next visit.</p></div>",
  "reportCss": "",
  "baseFontSize": 0,
  "stylesheets": []
}
```

</details>

<details>
<summary><code>mode: standard</code> (526 chars)</summary>

- **reportContentText**:

After Visit Summary  
  
Patient: Homer J. Simpson  
  
Visit Date: January 10, 2026  
  
Provider: Julius Hibbert, MD  
  
Reason for Visit: Annual Physical  
  
  
What we discussed today  
  
- Weight management - referred to dietitian  
- Blood pressure not at goal - continue current medications  
- Lipid panel results - reviewed  
  
  
Medications  
  
- Lisinopril 10mg daily  
- Atorvastatin 20mg daily  
  
  
Next Steps  
  
Follow up in 3 months. Schedule lipid panel before next visit.

</details>

<details>
<summary><code>mode: concise</code> (526 chars)</summary>

- **reportContentText**:

After Visit Summary  
  
Patient: Homer J. Simpson  
  
Visit Date: January 10, 2026  
  
Provider: Julius Hibbert, MD  
  
Reason for Visit: Annual Physical  
  
  
What we discussed today  
  
- Weight management - referred to dietitian  
- Blood pressure not at goal - continue current medications  
- Lipid panel results - reviewed  
  
  
Medications  
  
- Lisinopril 10mg daily  
- Atorvastatin 20mg daily  
  
  
Next Steps  
  
Follow up in 3 months. Schedule lipid panel before next visit.

</details>

<details>
<summary><code>mode: json</code> (497 chars)</summary>

```json
{
  "reportContentText": "After Visit Summary\n\nPatient: Homer J. Simpson\n\nVisit Date: January 10, 2026\n\nProvider: Julius Hibbert, MD\n\nReason for Visit: Annual Physical\n\n\nWhat we discussed today\n\n- Weight management - referred to dietitian\n- Blood pressure not at goal - continue current medications\n- Lipid panel results - reviewed\n\n\nMedications\n\n- Lisinopril 10mg daily\n- Atorvastatin 20mg daily\n\n\nNext Steps\n\nFollow up in 3 months. Schedule lipid panel before next visit."
}
```

</details>

---

### `get_scheduling_options`

The providers this patient has seen before that MyChart lets them book online, with each one’s locations and the reasons for visit it can be booked for. Start here: pass a provider ID and reason Id to get_appointment_slots.

<details>
<summary><code>mode: raw</code> (14306 chars)</summary>

```json
{
  "WorkflowSettings": {
    "WorkflowType": 0,
    "FromMinutesOffset": null,
    "FromDaysOffset": 0,
    "ToDaysOffset": 180,
    "NewProvFromDaysOffset": 0,
    "NewProvToDaysOffset": 0,
    "TicketId": null,
    "Csn": null,
    "RootDecisionTreeId": "",
    "DecisionTreeNodeId": "",
    "DecisionTreeAnswerId": null,
    "DecisionTreeNodeCsn": "",
    "AllowedProviderIds": null,
    "PreselectedProviderIds": null,
    "AllowedDepartmentIds": null,
    "PreselectedDepartmentIds": null,
    "PreselectedPatientType": 0,
    "AllowedReasonForVisitIds": null,
    "AllowedVisitTypeIds": null,
    "PreselectedReasonForVisitIds": null,
    "AllowedSpecialtyIds": [],
    "PreselectedSpecialtyId": null,
    "PreselectedSlotUID": null,
    "PromotedSpecialtyIds": [],
    "StartDate": null,
    "EndDate": null,
    "CampaignId": "",
    "LinkSource": null,
    "ReferringPage": null,
    "TermIds": null,
    "InsuranceId": null,
    "ProviderStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "DepartmentStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "ReasonForVisitStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "QuickScheduleStepSettings": null,
    "SpecialtyStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "DateRangeSettings": null,
    "TimePreferences": null,
    "UseOnFileTimePreferences": false,
    "SchedulePreferences": {
      "Days": [],
      "Times": [],
      "TimeStrings": []
    },
    "DaysOfWeekList": [],
    "PreselectedFilters": [],
    "AvailableFilters": [],
    "AllowTeamScheduling": 0,
    "ShowTeamBeforeSearch": 0,
    "SchedulingVerificationSteps": null,
    "AllowODVVComments": false,
    "RequireODVVComments": false,
    "RequireRequestComments": false,
    "ShowOtherProviderOption": false,
    "ShowOtherRfvOption": false,
    "MaxCommentsLength": 0,
    "RequireECheckInForTelemedicine": false,
    "MultiPhaseECheckInOn": false,
    "AllowOpenSchedulingWizard": false,
    "CanShowProviderFinderDefaultLink": false,
    "CanShowLocationFinderDefaultLink": false,
    "AllowOnMyWay": false,
    "DisableFavoriteAppointments": false,
    "RequestReasons": [],
    "RequireRescheduleReason": false,
    "RescheduleReasons": [],
    "LocationGroupMethod": 0,
    "LocationGroupingBehavior": 0,
    "ProviderNameDisplayFormat": 0,
    "Viewers": [],
    "AllowSelectViewers": false,
    "ShowViewers": false,
    "ShowInsuranceVerificationStep": true,
    "ShowDemographicVerificationStep": false,
    "HasOnDemandVideoVisitSecurity": false,
    "ShowVideoVisitSidebar": false,
    "HasQuickScheduleSecurity": false,
    "ShowEVisitSidebar": false,
    "HasAppointmentDetailsSecurity": false,
    "HasProviderDetailsSecurity": false,
    "IsAlwaysSelfPay": false,
    "ShowSidebarLinks": false,
    "GeolocationNumLocationsToSelect": 0,
    "GeolocationInnerRadius": 0,
    "GeolocationOuterRadius": 0,
    "MaxOpenSchedulingApptCount": 0,
    "CurrentDTE": 0,
    "IsReservationAllowed": false,
    "GeolocationDistanceUnits": 0,
    "GeolocationStreetAddress": [],
    "Banners": [],
    "AllowSelfSignup": false,
    "IsLoginEnabled": false,
    "TopicIds": [],
    "TopicNames": [],
    "IsWorkflowTurnedOn": false,
    "IsSortingByAvailability": false,
    "ServiceAreas": null,
    "StringKey": null,
    "DisableScheduleAsGuest": false,
    "DefaultProviderLanguages": [],
    "IsStandaloneWidget": false,
    "IsFromPrelogin": false,
    "IsFromShopperState": false,
    "HasSeparateLocationSelectionInTicketBundles": false,
    "IsPatientLocationStepRequired": false,
    "IsProxy": false,
    "ProxyContextName": "",
    "IsAdminLoginFromHyperspace": false,
    "SkipMobileLogout": false,
    "AllowMobileSchedulingInlineRedirects": false,
    "HasPatientLocationRule": false,
    "EmbeddedConsecutiveSlotLoadLimit": 0,
    "CanUseCadenceAppointmentRequests": false,
    "IsInSchedulingDebugMode": false,
    "DebugModeBanner": null,
    "SourceWorkflow": 0,
    "HideBackNavigation": false,
    "IsDemoMode": false,
    "FinderType": null,
    "FromVisits": null,
    "CanAccessMOVisits": false,
    "DxoId": null,
    "UseLegacyQuestionnaires": false
  },
  "Providers": [
    {
      "Name": "Julius Hibbert, MD",
      "NameLastFirst": "Hibbert, Julius, MD",
      "BioSlug": "",
      "BioId": "",
      "PcpType": null,
      "SpecialtyIds": [],
      "Specialties": [
        {
          "Value": "",
          "Number": "",
          "Title": "Internal Medicine",
          "Abbreviation": "IM",
          "Abbr": null,
          "Comment": null,
          "IsInactive": false,
          "TitleUtf8": "",
          "AbbreviationUtf8": "",
          "IsFallbackUsed": false
        }
      ],
      "PhotoUrl": "",
      "WebPageUrl": "",
      "AllowedTelemedicineLocations": "",
      "PhotoClass": "",
      "IsStandardProvider": true,
      "IsPCP": true,
      "TeamProviders": [],
      "Languages": [],
      "Gender": "",
      "Credentials": "MD",
      "ClinicalInterests": [],
      "Affiliations": null,
      "SpecialtySearchTerms": [],
      "ID": "PROV-HIBBERT",
      "NameUTF8": null
    }
  ],
  "Departments": [
    {
      "Name": "Springfield General Hospital",
      "Address": [
        "123 Main Street",
        "Springfield, NT 49007"
      ],
      "Coordinates": {
        "Latitude": 0,
        "Longitude": 0
      },
      "PhoneNumber": "555-0100",
      "OverridePhoneNumber": "",
      "IsUsingOverridePhoneNumber": false,
      "TimeZone": {
        "CacheTimeZone": {
          "Value": null,
          "Number": "",
          "Title": "",
          "Abbreviation": null,
          "Abbr": "",
          "Comment": "",
          "IsInactive": false,
          "TitleUtf8": null,
          "AbbreviationUtf8": null,
          "IsFallbackUsed": false
        },
        "DisplayName": "Eastern Time"
      },
      "FromMinutesOffset": null,
      "FromDaysOffset": 0,
      "ToDaysOffset": 180,
      "LookbackDays": 0,
      "AllowTeamScheduling": null,
      "AllowAppointmentRequest": false,
      "DistanceFromHome": 0,
      "SpecialtyGroupId": "",
      "IsEnabledForNewProviderWorkflow": false,
      "HoursOfOperation": [],
      "PhotoUrl": "",
      "CanLoginToSchedule": false,
      "ID": "DEP-SGH-PRIMARY",
      "NameUTF8": null
    }
  ],
  "Locations": [],
  "TelehealthLocations": null,
  "HomeOrganizationName": "",
  "ProviderDepartmentPairs": [
    {
      "ProviderId": "PROV-HIBBERT",
      "DepartmentId": "DEP-SGH-PRIMARY",
      "ChildProviderIds": [],
      "IsTeamMember": false,
      "CanRequest": false,
      "CanScheduleTelemedicine": false,
      "CanLoginToSchedule": false,
      "VisitTypeInformation": [],
      "IsInNetwork": false,
      "PoolLine": null,
      "PoolTier": null
    }
  ],
  "ReasonsForVisit": [
    {
      "Id": "RFV-FOLLOW-UP",
      "CategoryValue": "10",
      "Title": "Follow-up visit",
      "DisplayName": "Follow-up visit",
      "CanDirectSchedule": true,
      "CanRequest": false,
      "CanRequestWithoutOverrides": false,
      "DefaultVisitTypeId": "VT-FOLLOW-UP",
      "AllowProviderSelect": true,
      "ReasonForVisitFirst": true,
      "ProviderFirst": false,
      "ProviderDisplayString": null,
      "LocationDisplayString": null,
      "NumberOfAvailableProviders": 0,
      "NumberOfAvailableLocations": 0,
      "ProviderIds": null,
      "DepartmentIds": null,
      "DirectProviderDepartmentPairIDs": [
        "PROV-HIBBERT^DEP-SGH-PRIMARY"
      ],
      "RequestProviderDepartmentPairIDs": [],
      "QuickScheduleProviderDepartmentPairIDs": [],
      "RawApptComponents": null,
      "ApptComponentItems": {
        "FromDte": 0,
        "ExpirationDte": 0
      },
      "PhotoUrl": null,
      "PhotoFileName": "",
      "SortOrder": 0,
      "AppointmentRequestIds": [],
      "SpecialtyGroupId": "",
      "EnabledForOnDemandVideoVisits": false,
      "TelemedicineVendorId": null,
      "TelemedicineVisitTypeId": null,
      "ScheduledTelemedicineVendorId": null,
      "OnDemandTelemedicineVendorId": null,
      "TelemedicineHardwareTestFdiId": null,
      "UseDeepLinkForHardwareTest": false,
      "TelemedicineMobileHardwareTestFdiId": null,
      "EnabledForQuickSchedule": false,
      "AllowedTelemedicineLocations": null,
      "AvailablePlatformsForLocalQuickSchedule": null,
      "AvailablePlatformsForLocalOnDemand": null,
      "InternallyAvailableForTelehealth": false,
      "ExternallyAvailableForTelehealth": false,
      "OnDemandRFV": null,
      "OnDemandOrganization": null,
      "OnDemandSlot": null,
      "LineInWDF40040": null,
      "LineInWDF15000": null,
      "InitiallyHidden": false,
      "Description": "",
      "IconCategoryId": 0,
      "CustomImage": "",
      "HasIncompleteSchedulingData": false,
      "ExpectedPatientType": 0,
      "HasPool": false,
      "Pool": null,
      "IconImageUrl": null,
      "IsPlaceholder": false
    },
    {
      "Id": "RFV-VIDEO",
      "CategoryValue": "50",
      "Title": "Video visit",
      "DisplayName": "Video visit",
      "CanDirectSchedule": true,
      "CanRequest": false,
      "CanRequestWithoutOverrides": false,
      "DefaultVisitTypeId": "VT-VIDEO",
      "AllowProviderSelect": true,
      "ReasonForVisitFirst": true,
      "ProviderFirst": false,
      "ProviderDisplayString": null,
      "LocationDisplayString": null,
      "NumberOfAvailableProviders": 0,
      "NumberOfAvailableLocations": 0,
      "ProviderIds": null,
      "DepartmentIds": null,
      "DirectProviderDepartmentPairIDs": [
        "PROV-HIBBERT^DEP-SGH-PRIMARY"
      ],
      "RequestProviderDepartmentPairIDs": [],
      "QuickScheduleProviderDepartmentPairIDs": [],
      "RawApptComponents": null,
      "ApptComponentItems": {
        "FromDte": 0,
        "ExpirationDte": 0
      },
      "PhotoUrl": null,
      "PhotoFileName": "",
      "SortOrder": 0,
      "AppointmentRequestIds": [],
      "SpecialtyGroupId": "",
      "EnabledForOnDemandVideoVisits": false,
      "TelemedicineVendorId": null,
      "TelemedicineVisitTypeId": null,
      "ScheduledTelemedicineVendorId": null,
      "OnDemandTelemedicineVendorId": null,
      "TelemedicineHardwareTestFdiId": null,
      "UseDeepLinkForHardwareTest": false,
      "TelemedicineMobileHardwareTestFdiId": null,
      "EnabledForQuickSchedule": false,
      "AllowedTelemedicineLocations": null,
      "AvailablePlatformsForLocalQuickSchedule": null,
      "AvailablePlatformsForLocalOnDemand": null,
      "InternallyAvailableForTelehealth": false,
      "ExternallyAvailableForTelehealth": false,
      "OnDemandRFV": null,
      "OnDemandOrganization": null,
      "OnDemandSlot": null,
      "LineInWDF40040": null,
      "LineInWDF15000": null,
      "InitiallyHidden": false,
      "Description": "",
      "IconCategoryId": 0,
      "CustomImage": "",
      "HasIncompleteSchedulingData": false,
      "ExpectedPatientType": 0,
      "HasPool": false,
      "Pool": null,
      "IconImageUrl": null,
      "IsPlaceholder": false
    },
    {
      "Id": "RFV-PHYSICAL",
      "CategoryValue": "2",
      "Title": "Annual physical exam",
      "DisplayName": "Annual physical exam",
      "CanDirectSchedule": true,
      "CanRequest": false,
      "CanRequestWithoutOverrides": false,
      "DefaultVisitTypeId": "VT-PHYSICAL",
      "AllowProviderSelect": true,
      "ReasonForVisitFirst": true,
      "ProviderFirst": false,
      "ProviderDisplayString": null,
      "LocationDisplayString": null,
      "NumberOfAvailableProviders": 0,
      "NumberOfAvailableLocations": 0,
      "ProviderIds": null,
      "DepartmentIds": null,
    
… (truncated; 6857 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (540 chars)</summary>

## providers (1)

### providers 1

- **ID**: PROV-HIBBERT
- **Name**: Julius Hibbert, MD
- **Specialties**: Internal Medicine

#### departments (1)

| ID | Name | Address | PhoneNumber |
| - | - | - | - |
| DEP-SGH-PRIMARY | Springfield General Hospital | 123 Main Street, Springfield, NT 49007 | 555-0100 |

#### reasonsForVisit (3)

| Id | Title | visitTypeName |
| - | - | - |
| RFV-FOLLOW-UP | Follow-up visit | Follow Up Appointment |
| RFV-VIDEO | Video visit | Video Visit |
| RFV-PHYSICAL | Annual physical exam | Annual Physical |

</details>

<details>
<summary><code>mode: concise</code> (293 chars)</summary>

## providers (1)

### providers 1

- **ID**: PROV-HIBBERT
- **Name**: Julius Hibbert, MD
- **departments**: Springfield General Hospital

#### reasonsForVisit (3)

| Id | Title |
| - | - |
| RFV-FOLLOW-UP | Follow-up visit |
| RFV-VIDEO | Video visit |
| RFV-PHYSICAL | Annual physical exam |

</details>

<details>
<summary><code>mode: json</code> (526 chars)</summary>

```json
{
  "providers": [
    {
      "ID": "PROV-HIBBERT",
      "Name": "Julius Hibbert, MD",
      "Specialties": [
        "Internal Medicine"
      ],
      "departments": [
        {
          "ID": "DEP-SGH-PRIMARY",
          "Name": "Springfield General Hospital",
          "Address": [
            "123 Main Street",
            "Springfield, NT 49007"
          ],
          "PhoneNumber": "555-0100"
        }
      ],
      "reasonsForVisit": [
        {
          "Id": "RFV-FOLLOW-UP",
          "Title": "Follow-up visit",
          "visitTypeName": "Follow Up Appointment"
        },
        {
          "Id": "RFV-VIDEO",
          "Title": "Video visit",
          "visitTypeName": "Video Visit"
        },
        {
          "Id": "RFV-PHYSICAL",
          "Title": "Annual physical exam",
          "visitTypeName": "Annual Physical"
        }
      ]
    }
  ]
}
```

</details>

---

### `get_lab_results`

Lab results with reference ranges and prior values for trending.

<details>
<summary><code>mode: raw</code> (42001 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/past-results/GetMultipleHistoricalResultComponents",
      "method": "POST",
      "requestBody": {
        "orderID": "GRP-CBC",
        "selectedComponentIDs": [],
        "isInitialLoad": true,
        "startTime": "",
        "endTime": "",
        "organizationID": "",
        "isCustomFilterEnabled": false,
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "historicalResults": {},
        "orderedComponentIDs": [],
        "reportID": "",
        "shouldShowBedsideActiveView": false
      }
    },
    {
      "path": "/api/past-results/GetMultipleHistoricalResultComponents",
      "method": "POST",
      "requestBody": {
        "orderID": "GRP-CMP",
        "selectedComponentIDs": [],
        "isInitialLoad": true,
        "startTime": "",
        "endTime": "",
        "organizationID": "",
        "isCustomFilterEnabled": false,
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "historicalResults": {},
        "orderedComponentIDs": [],
        "reportID": "",
        "shouldShowBedsideActiveView": false
      }
    },
    {
      "path": "/api/past-results/GetMultipleHistoricalResultComponents",
      "method": "POST",
      "requestBody": {
        "orderID": "GRP-CT",
        "selectedComponentIDs": [],
        "isInitialLoad": true,
        "startTime": "",
        "endTime": "",
        "organizationID": "",
        "isCustomFilterEnabled": false,
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "historicalResults": {},
        "orderedComponentIDs": [],
        "reportID": "",
        "shouldShowBedsideActiveView": false
      }
    },
    {
      "path": "/api/past-results/GetMultipleHistoricalResultComponents",
      "method": "POST",
      "requestBody": {
        "orderID": "GRP-LIPID",
        "selectedComponentIDs": [],
        "isInitialLoad": true,
        "startTime": "",
        "endTime": "",
        "organizationID": "",
        "isCustomFilterEnabled": false,
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "historicalResults": {
          "COMP-CHOL": {
            "oldestResultISO": "2024-01-08T09:00:00",
            "hideGraph": false,
            "showAbnormalFlag": true,
            "historicalResultData": [
              {
                "value": "255",
                "isValueRtf": false,
                "numericValue": 255,
                "referenceRange": {
                  "low": 125,
                  "high": 200,
                  "displayLow": "125",
                  "displayHigh": "200",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "125 - 200 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2024-01-08T09:00:00"
              },
              {
                "value": "268",
                "isValueRtf": false,
                "numericValue": 268,
                "referenceRange": {
                  "low": 125,
                  "high": 200,
                  "displayLow": "125",
                  "displayHigh": "200",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "125 - 200 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2025-01-06T09:00:00"
              },
              {
                "value": "280",
                "isValueRtf": false,
                "numericValue": 280,
                "referenceRange": {
                  "low": 125,
                  "high": 200,
                  "displayLow": "125",
                  "displayHigh": "200",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "125 - 200 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2026-01-10T09:00:00"
              }
            ],
            "componentID": "COMP-CHOL",
            "name": "Total Cholesterol",
            "commonName": "Total Cholesterol",
            "units": "mg/dL"
          },
          "COMP-LDL": {
            "oldestResultISO": "2024-01-08T09:00:00",
            "hideGraph": false,
            "showAbnormalFlag": true,
            "historicalResultData": [
              {
                "value": "170",
                "isValueRtf": false,
                "numericValue": 170,
                "referenceRange": {
                  "low": 0,
                  "high": 100,
                  "displayLow": "0",
                  "displayHigh": "100",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "0 - 100 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2024-01-08T09:00:00"
              },
              {
                "value": "182",
                "isValueRtf": false,
                "numericValue": 182,
                "referenceRange": {
                  "low": 0,
                  "high": 100,
                  "displayLow": "0",
                  "displayHigh": "100",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "0 - 100 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2025-01-06T09:00:00"
              },
              {
                "value": "190",
                "isValueRtf": false,
                "numericValue": 190,
                "referenceRange": {
                  "low": 0,
                  "high": 100,
                  "displayLow": "0",
                  "displayHigh": "100",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "0 - 100 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2026-01-10T09:00:00"
              }
            ],
            "componentID": "COMP-LDL",
            "name": "LDL Cholesterol",
            "commonName": "LDL Cholesterol",
            "units": "mg/dL"
          }
        },
        "orderedComponentIDs": [
          "COMP-CHOL",
          "COMP-LDL"
        ],
        "reportID": "",
        "shouldShowBedsideActiveView": false
      }
    },
    {
      "path": "/api/past-results/GetMultipleHistoricalResultComponents",
      "method": "POST",
      "requestBody": {
        "orderID": "GRP-XRAY",
        "selectedComponentIDs": [],
        "isInitialLoad": true,
        "startTime": "",
        "endTime": "",
        "organizationID": "",
        "isCustomFilterEnabled": false,
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "historicalResults": {},
        "orderedComponentIDs": [],
        "reportID": "",
        "shouldShowBedsideActiveView": false
      }
    },
    {
      "path": "/api/report-content/LoadReportContent",
      "method": "POST",
      "requestBody": {
        "reportID": "RPT-IMAGING-001",
        "assumedVariables": {
          "ordId": "ORD-CT-001",
          "ordDat": "ORD-CT-001-DAT"
        },
        "isFullReportPage": false,
        "uniqueClass": "EID-4",
        "nonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "reportContent": "<div class=\"report-content\"><h3>CT Head without Contrast</h3><p>FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons (at least 5).</p></div>",
        "reportCss": "",
        "baseFontSize": 0,
        "stylesheets": []
      }
    },
    {
      "path": "/api/report-content/LoadReportContent",
      "method": "POST",
      "requestBody": {
        "reportID": "RPT-IMAGING-001",
        "assumedVariables": {
          "ordId": "ORD-XRAY-001",
          "ordDat": "ORD-XRAY-001-DAT"
        },
        "isFullReportPage": false,
        "uniqueClass": "EID-4",
        "nonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "reportContent": "<div class=\"report-content\"><h3>XR Skull 2 Views</h3><p>FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons.</p><div data-fdi-context='{\"fdi\":\"FDI-XRAY-001\",\"ord\":\"ORD-XRAY-001\"}'><a href=\"#\">View Images</a></div></div>",
        "reportCss": "",
        "baseFontSize": 0,
        "stylesheets": []
      }
    },
    {
      "path": "/api/test-results/GetDetails",
      "method": "POST",
      "requestBody": {
        "orderKey": "GRP-CBC",
        "organizationID": "",
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "orderName": "Complete Blood Count",
        "key": "RES-CBC",
        "results": [
          {
            "canGenerateLLMSummary": false,
            "feedbackSubmitted": false,
            "isBedsideTablet": false,
            "name": "Complete Blood Count",
            "key": "RES-CBC",
            "showName": false,
            "showDetails": true,
            "orderMetadata": {
              "orderProviderName": "Julius Hibbert, MD",
              "readingProviderName": "",
              "resultTimestampDisplay": "Jan 10, 2026 10:30 AM",
              "prioritizedInstantISO": "2026-01-10T10:30:00",
              "prioritizedInstantDisplay": "Jan 10, 2026 10:30 AM",
              "latestUpdateInstantISO": "2026-01-10T10:30:00",
              "collectionTimestampsDisplay": "Jan 10, 2026 9:00 AM",
              "specimensDisplay": "Blood",
              "resultStatus": "Final",
              "resultingLab": {
                "name": "Springfield General Hospital Lab",
                "address": [
                  "123 Main Street",
                  "Springfield, NT 49007"
                ],
                "phoneNumber": "(555) 636-3000",
                "labDirector": "Julius Hibbert, MD",
                "cliaNumber": "",
                "accreditationType": ""
              },
              "resultType": "LAB",
              "read": "Read",
              "associatedDiagnoses": []
            },
            "resultComponents": [
              {
                "componentInfo": {
                  "componentID": "COMP-WBC",
                  "name": "White Blood Cell Count",
                  "commonName": "WBC",
                  "units": "K/uL"
                },
                "componentResultInfo": {
                  "value": "6.8",
                  "isValueRtf": false,
                  "numericValue": 6.8,
                  "referenceRange": {
                    "low": 4,
                    "high": 11,
                    "displayLow": "4.0",
                    "displayHigh": "11.0",
                    "lowerBoundExclusive": false,
                    "upperBoundExclusive": false,
                    "formattedReferenceRange": "4.0 - 11.0 K/uL"
                  },
                  "abnormalFlagCategoryValue": "Unknown"
                },
                "componentComments": {
                  "isRTF": false,
                  "hasContent": false,
                  "contentAsString": "",
                  "contentAsHtml": ""
                }
              },
              {
                "componentInfo": {
                  "componentID": "COMP-RBC",
                  "na
… (truncated; 59451 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (21363 chars)</summary>

## orders (5)

### orders 1

- **orderName**: Comprehensive Metabolic Panel
- **key**: RES-CMP
- **isInpatient**: false
- **isEDVisit**: false
- **formattedAdmitDate**: (empty)
- **formattedDischargeDate**: (empty)

#### results (1)

##### results 1

- **name**: Comprehensive Metabolic Panel
- **key**: RES-CMP
- **isAbnormal**: false
- **hasComment**: false
- **warningType**: (empty)
- **warningMessage**: (empty)

###### orderMetadata

- **prioritizedInstantISO**: 2026-01-10T10:30:00
- **prioritizedInstantDisplay**: Jan 10, 2026 10:30 AM
- **resultTimestampDisplay**: Jan 10, 2026 10:30 AM
- **latestUpdateInstantISO**: 2026-01-10T10:30:00
- **collectionTimestampsDisplay**: Jan 10, 2026 9:00 AM
- **specimensDisplay**: Blood
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD
- **authorizingProviderName**: (none)
- **readingProviderName**: (empty)
- **resultType**: LAB
- **associatedDiagnoses**: (none)

###### resultingLab

- **name**: Springfield General Hospital Lab
- **address**: 123 Main Street, Springfield, NT 49007
- **phoneNumber**: (555) 636-3000
- **labDirector**: Julius Hibbert, MD
- **cliaNumber**: (empty)
- **accreditationType**: (empty)

###### resultComponents (5)

###### resultComponents 1

###### componentInfo

- **componentID**: COMP-GLU
- **name**: Glucose
- **commonName**: Glucose
- **units**: mg/dL

###### componentResultInfo

- **valueText**: 92
- **numericValue**: 92
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 65 - 99 mg/dL
- **low**: 65
- **high**: 99
- **displayLow**: 65
- **displayHigh**: 99
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### resultComponents 2

###### componentInfo

- **componentID**: COMP-NA
- **name**: Sodium
- **commonName**: Sodium
- **units**: mmol/L

###### componentResultInfo

- **valueText**: 140
- **numericValue**: 140
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 135 - 145 mmol/L
- **low**: 135
- **high**: 145
- **displayLow**: 135
- **displayHigh**: 145
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### resultComponents 3

###### componentInfo

- **componentID**: COMP-K
- **name**: Potassium
- **commonName**: Potassium
- **units**: mmol/L

###### componentResultInfo

- **valueText**: 4.2
- **numericValue**: 4.2
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 3.5 - 5.1 mmol/L
- **low**: 3.5
- **high**: 5.1
- **displayLow**: 3.5
- **displayHigh**: 5.1
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### resultComponents 4

###### componentInfo

- **componentID**: COMP-CREAT
- **name**: Creatinine
- **commonName**: Creatinine
- **units**: mg/dL

###### componentResultInfo

- **valueText**: 0.9
- **numericValue**: 0.9
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 0.6 - 1.3 mg/dL
- **low**: 0.6
- **high**: 1.3
- **displayLow**: 0.6
- **displayHigh**: 1.3
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### resultComponents 5

###### componentInfo

- **componentID**: COMP-ALT
- **name**: ALT
- **commonName**: ALT
- **units**: U/L

###### componentResultInfo

- **valueText**: 30
- **numericValue**: 30
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 9 - 46 U/L
- **low**: 9
- **high**: 46
- **displayLow**: 9
- **displayHigh**: 46
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### studyResult

###### narrative

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)

###### impression

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)
- **addenda**: (none)
- **transcriptions**: (none)
- **ecgDiagnosis**: (none)
- **hasStudyContent**: false
- **isFullResultText**: false
- **isCupidAddendum**: (none)

###### resultNote

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)

###### resultLetter

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)
- **providerComments**: (none)

###### reportDetails

- **reportID**: (empty)
- **isDownloadablePDFReport**: false
- **reportContentText**: (none)
- **imageStudies**: (none)
- **scans**: (none)

###### fdiLink

- **redirectUrl**: (none)

#### historicalResults

(empty)

### orders 2

- **orderName**: Lipid Panel
- **key**: RES-LIPID
- **isInpatient**: false
- **isEDVisit**: false
- **formattedAdmitDate**: (empty)
- **formattedDischargeDate**: (empty)

#### results (1)

##### results 1

- **name**: Lipid Panel
- **key**: RES-LIPID
- **isAbnormal**: true
- **hasComment**: false
- **warningType**: (empty)
- **warningMessage**: (empty)

###### orderMetadata

- **prioritizedInstantISO**: 2026-01-10T10:30:00
- **prioritizedInstantDisplay**: Jan 10, 2026 10:30 AM
- **resultTimestampDisplay**: Jan 10, 2026 10:30 AM
- **latestUpdateInstantISO**: 2026-01-10T10:30:00
- **collectionTimestampsDisplay**: Jan 10, 2026 9:00 AM
- **specimensDisplay**: Blood
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD
- **authorizingProviderName**: (none)
- **readingProviderName**: (empty)
- **resultType**: LAB
- **associatedDiagnoses**: (none)

###### resultingLab

- **name**: Springfield General Hospital Lab
- **address**: 123 Main Street, Springfield, NT 49007
- **phoneNumber**: (555) 636-3000
- **labDirector**: Julius Hibbert, MD
- **cliaNumber**: (empty)
- **accreditationType**: (empty)

###### resultComponents (4)

###### resultComponents 1

###### componentInfo

- **componentID**: COMP-CHOL
- **name**: Total Cholesterol
- **commonName**: Total Cholesterol
- **units**: mg/dL

###### componentResultInfo

- **valueText**: 280
- **numericValue**: 280
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 125 - 200 mg/dL
- **low**: 125
- **high**: 200
- **displayLow**: 125
- **displayHigh**: 200
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### resultComponents 2

###### componentInfo

- **componentID**: COMP-LDL
- **name**: LDL Cholesterol
- **commonName**: LDL Cholesterol
- **units**: mg/dL

###### componentResultInfo

- **valueText**: 190
- **numericValue**: 190
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 0 - 100 mg/dL
- **low**: 0
- **high**: 100
- **displayLow**: 0
- **displayHigh**: 100
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### resultComponents 3

###### componentInfo

- **componentID**: COMP-HDL
- **name**: HDL Cholesterol
- **commonName**: HDL Cholesterol
- **units**: mg/dL

###### componentResultInfo

- **valueText**: 35
- **numericValue**: 35
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 40 - 60 mg/dL
- **low**: 40
- **high**: 60
- **displayLow**: 40
- **displayHigh**: 60
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### resultComponents 4

###### componentInfo

- **componentID**: COMP-TRIG
- **name**: Triglycerides
- **commonName**: Triglycerides
- **units**: mg/dL

###### componentResultInfo

- **valueText**: 350
- **numericValue**: 350
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 0 - 150 mg/dL
- **low**: 0
- **high**: 150
- **displayLow**: 0
- **displayHigh**: 150
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### studyResult

###### narrative

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)

###### impression

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)
- **addenda**: (none)
- **transcriptions**: (none)
- **ecgDiagnosis**: (none)
- **hasStudyContent**: false
- **isFullResultText**: false
- **isCupidAddendum**: (none)

###### resultNote

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)

###### resultLetter

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)
- **providerComments**: (none)

###### reportDetails

- **reportID**: (empty)
- **isDownloadablePDFReport**: false
- **reportContentText**: (none)
- **imageStudies**: (none)
- **scans**: (none)

###### fdiLink

- **redirectUrl**: (none)

#### historicalResults

##### COMP-CHOL

- **name**: Total Cholesterol
- **commonName**: Total Cholesterol
- **units**: mg/dL
- **oldestResultISO**: 2024-01-08T09:00:00

###### historicalResultData (3)

###### historicalResultData 1

- **dateISO**: 2024-01-08T09:00:00
- **value**: 255
- **numericValue**: 255
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 125 - 200 mg/dL
- **low**: 125
- **high**: 200
- **displayLow**: 125
- **displayHigh**: 200
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### historicalResultData 2

- **dateISO**: 2025-01-06T09:00:00
- **value**: 268
- **numericValue**: 268
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 125 - 200 mg/dL
- **low**: 125
- **high**: 200
- **displayLow**: 125
- **displayHigh**: 200
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### historicalResultData 3

- **dateISO**: 2026-01-10T09:00:00
- **value**: 280
- **numericValue**: 280
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 125 - 200 mg/dL
- **low**: 125
- **high**: 200
- **displayLow**: 125
- **displayHigh**: 200
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

##### COMP-LDL

- **name**: LDL Cholesterol
- **commonName**: LDL Cholesterol
- **units**: mg/dL
- **oldestResultISO**: 2024-01-08T09:00:00

###### historicalResultData (3)

###### historicalResultData 1

- **dateISO**: 2024-01-08T09:00:00
- **value**: 170
- **numericValue**: 170
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 0 - 100 mg/dL
- **low**: 0
- **high**: 100
- **displayLow**: 0
- **displayHigh**: 100
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### historicalResultData 2

- **dateISO**: 2025-01-06T09:00:00
- **value**: 182
- **numericValue**: 182
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 0 - 100 mg/dL
- **low**: 0
- **high**: 100
- **displayLow**: 0
- **displayHigh**: 100
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### historicalResultData 3

- **dateISO**: 2026-01-10T09:00:00
- **value**: 190
- **numericValue**: 190
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 0 - 100 mg/dL
- **low**: 0
- **high**: 100
- **displayLow**: 0
- **displayHigh**: 100
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

### orders 3

- **orderName**: Complete Blood Count
- **key**: RES-CBC
- **isInpatient**: false
- **isEDVisit**: false
- **formattedAdmitDate**: (empty)
- **formattedDischargeDate**: (empty)

#### results (1)

##### results 1

- **name**: Complete Blood Count
- **key**: RES-CBC
- **isAbnormal**: false
- **hasComment**: false
- **warningType**: (empty)
- **warningMessage**: (empty)

###### orderMetadata

- **prioritizedInstantISO**: 2026-01-10T10:30:00
- **prioritizedInstantDisplay**: Jan 10, 2026 10:30 AM
- **resultTimestampDisplay**: Jan 10, 2026 10:30 AM
- **latestUpdateInstantISO**: 2026-01-10T10:30:00
- **collectionTimestampsDisplay**: Jan 10, 2026 9:00 AM
- **specimensDisplay**: Blood
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD
- **authorizingProviderName**: (none)
- **readingProviderName**: (empty)
- **resultType**: LAB
- **associatedDiagnoses**: (none)

###### resultingLab

- **name**: Springfield General Hospital Lab
- **address**: 123 Main Street, Springfield, NT 49007
- **phoneNumber**: (555) 636-3000
- **labDirector**: Julius Hibbert, MD
- **cliaNumber**: (empty)
- **accreditationType**: (empty)

###### resultComponents (5)

###### resultComponents 1

###### componentInfo

- **componentID**: COMP-WBC
- **name**: White Blood Cell Count
- **commonName**: WBC
- **units**: K/uL

###### componentResultInfo

- **valueText**: 6.8
- **numericValue**: 6.8
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 4.0 - 11.0 K/uL
- **low**: 4
- **high**: 11
- **displayLow**: 4.0
- **displayHigh**: 11.0
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### resultComponents 2

###### componentInfo

- **componentID**: COMP-RBC
- **name**: Red Blood Cell Count
- **commonName**: RBC
- **units**: M/uL

###### componentResultInfo

- **valueText**: 4.9
- **numericValue**: 4.9
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 4.2 - 5.8 M/uL
- **low**: 4.2
- **high**: 5.8
- **displayLow**: 4.2
- **displayHigh**: 5.8
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### resultComponents 3

###### componentInfo

- **componentID**: COMP-HGB
- **name**: Hemoglobin
- **commonName**: Hemoglobin
- **units**: g/dL

###### componentResultInfo

- **valueText**: 14.8
- **numericValue**: 14.8
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 13.2 - 17.1 g/dL
- **low**: 13.2
- **high**: 17.1
- **displayLow**: 13.2
- **displayHigh**: 17.1
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### resultComponents 4

###### componentInfo

- **componentID**: COMP-HCT
- **name**: Hematocrit
- **commonName**: Hematocrit
- **units**: %

###### componentResultInfo

- **valueText**: 44.1
- **numericValue**: 44.1
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 38.5 - 50.0 %
- **low**: 38.5
- **high**: 50
- **displayLow**: 38.5
- **displayHigh**: 50.0
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### resultComponents 5

###### componentInfo

- **componentID**: COMP-PLT
- **name**: Platelet Count
- **commonName**: Platelets
- **units**: K/uL

###### componentResultInfo

- **valueText**: 245
- **numericValue**: 245
- **isValueRtf**: false

###### referenceRange

- **formattedReferenceRange**: 140 - 400 K/uL
- **low**: 140
- **high**: 400
- **displayLow**: 140
- **displayHigh**: 400
- **lowerBoundExclusive**: false
- **upperBoundExclusive**: false

###### componentComments

- **contentAsString**: (empty)

###### studyResult

###### narrative

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)

###### impression

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)
- **addenda**: (none)
- **transcriptions**: (none)
- **ecgDiagnosis**: (none)
- **hasStudyContent**: false
- **isFullResultText**: false
- **isCupidAddendum**: (none)

###### resultNote

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)

###### resultLetter

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)
- **providerComments**: (none)

###### reportDetails

- **reportID**: (empty)
- **isDownloadablePDFReport**: false
- **reportContentText**: (none)
- **imageStudies**: (none)
- **scans**: (none)

###### fdiLink

- **redirectUrl**: (none)

#### historicalResults

(empty)

### orders 4

- **orderName**: XR Skull 2 Views
- **key**: RES-XRAY
- **isInpatient**: false
- **isEDVisit**: false
- **formattedAdmitDate**: (empty)
- **formattedDischargeDate**: (empty)

#### results (1)

##### results 1

- **name**: XR Skull 2 Views
- **key**: RES-XRAY
- **isAbnormal**: false
- **hasComment**: false
- **warningType**: (empty)
- **warningMessage**: (empty)

###### orderMetadata

- **prioritizedInstantISO**: 2025-08-05T11:00:00
- **prioritizedInstantDisplay**: Aug 5, 2025 11:00 AM
- **resultTimestampDisplay**: Aug 5, 2025 11:00 AM
- **latestUpdateInstantISO**: 2025-08-05T11:00:00
- **collectionTimestampsDisplay**: Aug 5, 2025 10:00 AM
- **specimensDisplay**: (empty)
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD
- **authorizingProviderName**: (none)
- **readingProviderName**: Julius Hibbert, MD
- **resultType**: IMAGING
- **associatedDiagnoses**: (none)

###### resultingLab

- **name**: Springfield General Hospital Radiology
- **address**: 123 Main Street, Springfield, NT 49007
- **phoneNumber**: (555) 636-3000
- **labDirector**: Julius Hibbert, MD
- **cliaNumber**: (empty)
- **accreditationType**: (empty)
- **resultComponents**: (none)

###### studyResult

###### narrative

- **contentAsString**: FINDINGS: Calvarium is intact. Multiple radiopaque foreign bodies identified within the cranial vault consistent with crayon-shaped objects (at least 5). No acute fracture. No intracranial hemorrhage. Sella turcica is normal.
- **signingInstantTimestamp**: 2025-08-05T11:00:00Z

###### impression

- **contentAsString**: IMPRESSION: Multiple crayon-shaped foreign bodies within the cranial vault. Clinical correlation recommended. Consider neurosurgical consultation for foreign body removal. Patient states he has had crayons in his brain since childhood.
- **signingInstantTimestamp**: 2025-08-05T11:00:00Z
- **addenda**: (none)
- **transcriptions**: (none)
- **ecgDiagnosis**: (none)
- **hasStudyContent**: true
- **isFullResultText**: false
- **isCupidAddendum**: (none)

###### resultNote

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)

###### resultLetter

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)
- **providerComments**: (none)

###### reportDetails

- **reportID**: RPT-IMAGING-001
- **isDownloadablePDFReport**: false
- **reportContentText**:

XR Skull 2 Views  
  
FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons.  
  
View Images

###### imageStudies (1)

| studyDescription | modality | studyDate | numberOfImages |
| - | - | - | - |
| XR Skull 2 Views | CR | 2025-08-05 | 2 |
- **scans**: (none)

###### fdiLink

- **redirectUrl**: (none)

#### historicalResults

(empty)

### orders 5

- **orderName**: CT Head without Contrast
- **key**: RES-CT
- **isInpatient**: false
- **isEDVisit**: false
- **formattedAdmitDate**: (empty)
- **formattedDischargeDate**: (empty)

#### results (1)

##### results 1

- **name**: CT Head without Contrast
- **key**: RES-CT
- **isAbnormal**: false
- **hasComment**: false
- **warningType**: (empty)
- **warningMessage**: (empty)

###### orderMetadata

- **prioritizedInstantISO**: 2025-09-15T15:00:00
- **prioritizedInstantDisplay**: Sep 15, 2025 3:00 PM
- **resultTimestampDisplay**: Sep 15, 2025 3:00 PM
- **latestUpdateInstantISO**: 2025-09-15T15:00:00
- **collectionTimestampsDisplay**: Sep 15, 2025 2:30 PM
- **specimensDisplay**: (empty)
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD
- **authorizingProviderName**: (none)
- **readingProviderName**: Julius Hibbert, MD
- **resultType**: IMAGING
- **associatedDiagnoses**: (none)

###### resultingLab

- **name**: Springfield General Hospital Radiology
- **address**: 123 Main Street, Springfield, NT 49007
- **phoneNumber**: (555) 636-3000
- **labDirector**: Julius Hibbert, MD
- **cliaNumber**: (empty)
- **accreditationType**: (empty)
- **resultComponents**: (none)

###### studyResult

###### narrative

- **contentAsString**: FINDINGS: CT of the head without contrast. Multiple radiopaque foreign bodies identified within the cranial vault, consistent with crayon-shaped objects (at least 5 individual crayons). No acute intracranial hemorrhage. No midline shift. Ventricles are normal in size and configuration. Gray-white matter differentiation is preserved. No acute fracture identified.
- **signingInstantTimestamp**: 2025-09-15T15:00:00Z

###### impression

- **contentAsString**: IMPRESSION: 1. Multiple crayon-shaped foreign bodies within the cranial vault, unchanged from prior X-ray. 2. No acute intracranial abnormality. 3. Recommend continued monitoring. Patient declines surgical removal stating "the crayons keep me creative."
- **signingInstantTimestamp**: 2025-09-15T15:00:00Z
- **addenda**: (none)
- **transcriptions**: (none)
- **ecgDiagnosis**: (none)
- **hasStudyContent**: true
- **isFullResultText**: false
- **isCupidAddendum**: (none)

###### resultNote

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)

###### resultLetter

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)
- **providerComments**: (none)

###### reportDetails

- **reportID**: RPT-IMAGING-001
- **isDownloadablePDFReport**: false
- **reportContentText**:

CT Head without Contrast  
  
FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons (at least 5).

###### imageStudies (1)

| studyDescription | modality | studyDate | numberOfImages |
| - | - | - | - |
| CT Head without Contrast | CT | 2025-09-15 | 9 |
- **scans**: (none)

###### fdiLink

- **redirectUrl**: /Extensibility/Redirection/FdiRedirection?fdi=FDI-CT-001&ord=ORD-CT-001

#### historicalResults

(empty)

</details>

<details>
<summary><code>mode: concise</code> (5440 chars)</summary>

## orders (5)

### orders 1

- **orderName**: Comprehensive Metabolic Panel

#### results (1)

##### results 1

- **name**: Comprehensive Metabolic Panel
- **prioritizedInstantISO**: 2026-01-10T10:30:00
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD

###### resultComponents (5)

| name | commonName | units | valueText | formattedReferenceRange | contentAsString |
| - | - | - | - | - | - |
| Glucose | Glucose | mg/dL | 92 | 65 - 99 mg/dL | (empty) |
| Sodium | Sodium | mmol/L | 140 | 135 - 145 mmol/L | (empty) |
| Potassium | Potassium | mmol/L | 4.2 | 3.5 - 5.1 mmol/L | (empty) |
| Creatinine | Creatinine | mg/dL | 0.9 | 0.6 - 1.3 mg/dL | (empty) |
| ALT | ALT | U/L | 30 | 9 - 46 U/L | (empty) |
- **narrative**: (empty)
- **impression**: (empty)
- **addenda**: (none)
- **resultNote**: (empty)
- **resultLetter**: (empty)
- **reportContentText**: (none)
- **scans**: (none)

#### historicalResults

(empty)

### orders 2

- **orderName**: Lipid Panel

#### results (1)

##### results 1

- **name**: Lipid Panel
- **prioritizedInstantISO**: 2026-01-10T10:30:00
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD

###### resultComponents (4)

| name | commonName | units | valueText | formattedReferenceRange | contentAsString |
| - | - | - | - | - | - |
| Total Cholesterol | Total Cholesterol | mg/dL | 280 | 125 - 200 mg/dL | (empty) |
| LDL Cholesterol | LDL Cholesterol | mg/dL | 190 | 0 - 100 mg/dL | (empty) |
| HDL Cholesterol | HDL Cholesterol | mg/dL | 35 | 40 - 60 mg/dL | (empty) |
| Triglycerides | Triglycerides | mg/dL | 350 | 0 - 150 mg/dL | (empty) |
- **narrative**: (empty)
- **impression**: (empty)
- **addenda**: (none)
- **resultNote**: (empty)
- **resultLetter**: (empty)
- **reportContentText**: (none)
- **scans**: (none)

#### historicalResults

##### COMP-CHOL

- **name**: Total Cholesterol

###### historicalResultData (3)

| dateISO | value |
| - | - |
| 2024-01-08T09:00:00 | 255 |
| 2025-01-06T09:00:00 | 268 |
| 2026-01-10T09:00:00 | 280 |

##### COMP-LDL

- **name**: LDL Cholesterol

###### historicalResultData (3)

| dateISO | value |
| - | - |
| 2024-01-08T09:00:00 | 170 |
| 2025-01-06T09:00:00 | 182 |
| 2026-01-10T09:00:00 | 190 |

### orders 3

- **orderName**: Complete Blood Count

#### results (1)

##### results 1

- **name**: Complete Blood Count
- **prioritizedInstantISO**: 2026-01-10T10:30:00
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD

###### resultComponents (5)

| name | commonName | units | valueText | formattedReferenceRange | contentAsString |
| - | - | - | - | - | - |
| White Blood Cell Count | WBC | K/uL | 6.8 | 4.0 - 11.0 K/uL | (empty) |
| Red Blood Cell Count | RBC | M/uL | 4.9 | 4.2 - 5.8 M/uL | (empty) |
| Hemoglobin | Hemoglobin | g/dL | 14.8 | 13.2 - 17.1 g/dL | (empty) |
| Hematocrit | Hematocrit | % | 44.1 | 38.5 - 50.0 % | (empty) |
| Platelet Count | Platelets | K/uL | 245 | 140 - 400 K/uL | (empty) |
- **narrative**: (empty)
- **impression**: (empty)
- **addenda**: (none)
- **resultNote**: (empty)
- **resultLetter**: (empty)
- **reportContentText**: (none)
- **scans**: (none)

#### historicalResults

(empty)

### orders 4

- **orderName**: XR Skull 2 Views

#### results (1)

##### results 1

- **name**: XR Skull 2 Views
- **prioritizedInstantISO**: 2025-08-05T11:00:00
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD
- **resultComponents**: (none)
- **narrative**: FINDINGS: Calvarium is intact. Multiple radiopaque foreign bodies identified within the cranial vault consistent with crayon-shaped objects (at least 5). No acute fracture. No intracranial hemorrhage. Sella turcica is normal.
- **impression**: IMPRESSION: Multiple crayon-shaped foreign bodies within the cranial vault. Clinical correlation recommended. Consider neurosurgical consultation for foreign body removal. Patient states he has had crayons in his brain since childhood.
- **addenda**: (none)
- **resultNote**: (empty)
- **resultLetter**: (empty)
- **reportContentText**:

XR Skull 2 Views  
  
FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons.  
  
View Images

- **scans**: (none)

#### historicalResults

(empty)

### orders 5

- **orderName**: CT Head without Contrast

#### results (1)

##### results 1

- **name**: CT Head without Contrast
- **prioritizedInstantISO**: 2025-09-15T15:00:00
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD
- **resultComponents**: (none)
- **narrative**: FINDINGS: CT of the head without contrast. Multiple radiopaque foreign bodies identified within the cranial vault, consistent with crayon-shaped objects (at least 5 individual crayons). No acute intracranial hemorrhage. No midline shift. Ventricles are normal in size and configuration. Gray-white matter differentiation is preserved. No acute fracture identified.
- **impression**: IMPRESSION: 1. Multiple crayon-shaped foreign bodies within the cranial vault, unchanged from prior X-ray. 2. No acute intracranial abnormality. 3. Recommend continued monitoring. Patient declines surgical removal stating "the crayons keep me creative."
- **addenda**: (none)
- **resultNote**: (empty)
- **resultLetter**: (empty)
- **reportContentText**:

CT Head without Contrast  
  
FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons (at least 5).

- **scans**: (none)

#### historicalResults

(empty)

</details>

<details>
<summary><code>mode: json</code> (17190 chars)</summary>

```json
{
  "orders": [
    {
      "orderName": "Comprehensive Metabolic Panel",
      "key": "RES-CMP",
      "isInpatient": false,
      "isEDVisit": false,
      "formattedAdmitDate": "",
      "formattedDischargeDate": "",
      "results": [
        {
          "name": "Comprehensive Metabolic Panel",
          "key": "RES-CMP",
          "isAbnormal": false,
          "hasComment": false,
          "warningType": "",
          "warningMessage": "",
          "orderMetadata": {
            "prioritizedInstantISO": "2026-01-10T10:30:00",
            "prioritizedInstantDisplay": "Jan 10, 2026 10:30 AM",
            "resultTimestampDisplay": "Jan 10, 2026 10:30 AM",
            "latestUpdateInstantISO": "2026-01-10T10:30:00",
            "collectionTimestampsDisplay": "Jan 10, 2026 9:00 AM",
            "specimensDisplay": "Blood",
            "resultStatus": "Final",
            "orderProviderName": "Julius Hibbert, MD",
            "authorizingProviderName": null,
            "readingProviderName": "",
            "resultType": "LAB",
            "associatedDiagnoses": [],
            "resultingLab": {
              "name": "Springfield General Hospital Lab",
              "address": [
                "123 Main Street",
                "Springfield, NT 49007"
              ],
              "phoneNumber": "(555) 636-3000",
              "labDirector": "Julius Hibbert, MD",
              "cliaNumber": "",
              "accreditationType": ""
            }
          },
          "resultComponents": [
            {
              "componentInfo": {
                "componentID": "COMP-GLU",
                "name": "Glucose",
                "commonName": "Glucose",
                "units": "mg/dL"
              },
              "componentResultInfo": {
                "valueText": "92",
                "numericValue": 92,
                "isValueRtf": false,
                "referenceRange": {
                  "formattedReferenceRange": "65 - 99 mg/dL",
                  "low": 65,
                  "high": 99,
                  "displayLow": "65",
                  "displayHigh": "99",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false
                }
              },
              "componentComments": {
                "contentAsString": ""
              }
            },
            {
              "componentInfo": {
                "componentID": "COMP-NA",
                "name": "Sodium",
                "commonName": "Sodium",
                "units": "mmol/L"
              },
              "componentResultInfo": {
                "valueText": "140",
                "numericValue": 140,
                "isValueRtf": false,
                "referenceRange": {
                  "formattedReferenceRange": "135 - 145 mmol/L",
                  "low": 135,
                  "high": 145,
                  "displayLow": "135",
                  "displayHigh": "145",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false
                }
              },
              "componentComments": {
                "contentAsString": ""
              }
            },
            {
              "componentInfo": {
                "componentID": "COMP-K",
                "name": "Potassium",
                "commonName": "Potassium",
                "units": "mmol/L"
              },
              "componentResultInfo": {
                "valueText": "4.2",
                "numericValue": 4.2,
                "isValueRtf": false,
                "referenceRange": {
                  "formattedReferenceRange": "3.5 - 5.1 mmol/L",
                  "low": 3.5,
                  "high": 5.1,
                  "displayLow": "3.5",
                  "displayHigh": "5.1",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false
                }
              },
              "componentComments": {
                "contentAsString": ""
              }
            },
            {
              "componentInfo": {
                "componentID": "COMP-CREAT",
                "name": "Creatinine",
                "commonName": "Creatinine",
                "units": "mg/dL"
              },
              "componentResultInfo": {
                "valueText": "0.9",
                "numericValue": 0.9,
                "isValueRtf": false,
                "referenceRange": {
                  "formattedReferenceRange": "0.6 - 1.3 mg/dL",
                  "low": 0.6,
                  "high": 1.3,
                  "displayLow": "0.6",
                  "displayHigh": "1.3",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false
                }
              },
              "componentComments": {
                "contentAsString": ""
              }
            },
            {
              "componentInfo": {
                "componentID": "COMP-ALT",
                "name": "ALT",
                "commonName": "ALT",
                "units": "U/L"
              },
              "componentResultInfo": {
                "valueText": "30",
                "numericValue": 30,
                "isValueRtf": false,
                "referenceRange": {
                  "formattedReferenceRange": "9 - 46 U/L",
                  "low": 9,
                  "high": 46,
                  "displayLow": "9",
                  "displayHigh": "46",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false
                }
              },
              "componentComments": {
                "contentAsString": ""
              }
            }
          ],
          "studyResult": {
            "narrative": {
              "contentAsString": "",
              "signingInstantTimestamp": ""
            },
            "impression": {
              "contentAsString": "",
              "signingInstantTimestamp": ""
            },
            "addenda": [],
            "transcriptions": [],
            "ecgDiagnosis": [],
            "hasStudyContent": false,
            "isFullResultText": false,
            "isCupidAddendum": null
          },
          "resultNote": {
            "contentAsString": "",
            "signingInstantTimestamp": ""
          },
          "resultLetter": {
            "contentAsString": "",
            "signingInstantTimestamp": ""
          },
          "providerComments": [],
          "reportDetails": {
            "reportID": "",
            "isDownloadablePDFReport": false
          },
          "reportContentText": null,
          "imageStudies": [],
          "scans": [],
          "fdiLink": {
            "redirectUrl": null
          }
        }
      ],
      "historicalResults": {}
    },
    {
      "orderName": "Lipid Panel",
      "key": "RES-LIPID",
      "isInpatient": false,
      "isEDVisit": false,
      "formattedAdmitDate": "",
      "formattedDischargeDate": "",
      "results": [
        {
          "name": "Lipid Panel",
          "key": "RES-LIPID",
          "isAbnormal": true,
          "hasComment": false,
          "warningType": "",
          "warningMessage": "",
          "orderMetadata": {
            "prioritizedInstantISO": "2026-01-10T10:30:00",
            "prioritizedInstantDisplay": "Jan 10, 2026 10:30 AM",
            "resultTimestampDisplay": "Jan 10, 2026 10:30 AM",
            "latestUpdateInstantISO": "2026-01-10T10:30:00",
            "collectionTimestampsDisplay": "Jan 10, 2026 9:00 AM",
            "specimensDisplay": "Blood",
            "resultStatus": "Final",
            "orderProviderName": "Julius Hibbert, MD",
            "authorizingProviderName": null,
            "readingProviderName": "",
            "resultType": "LAB",
            "associatedDiagnoses": [],
            "resultingLab": {
              "name": "Springfield General Hospital Lab",
              "address": [
                "123 Main Street",
                "Springfield, NT 49007"
              ],
              "phoneNumber": "(555) 636-3000",
              "labDirector": "Julius Hibbert, MD",
              "cliaNumber": "",
              "accreditationType": ""
            }
          },
          "resultComponents": [
            {
              "componentInfo": {
                "componentID": "COMP-CHOL",
                "name": "Total Cholesterol",
                "commonName": "Total Cholesterol",
                "units": "mg/dL"
              },
              "componentResultInfo": {
                "valueText": "280",
                "numericValue": 280,
                "isValueRtf": false,
                "referenceRange": {
                  "formattedReferenceRange": "125 - 200 mg/dL",
                  "low": 125,
                  "high": 200,
                  "displayLow": "125",
                  "displayHigh": "200",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false
                }
              },
              "componentComments": {
                "contentAsString": ""
              }
            },
            {
              "componentInfo": {
                "componentID": "COMP-LDL",
                "name": "LDL Cholesterol",
                "commonName": "LDL Cholesterol",
                "units": "mg/dL"
              },
              "componentResultInfo": {
                "valueText": "190",
                "numericValue": 190,
                "isValueRtf": false,
                "referenceRange": {
                  "formattedReferenceRange": "0 - 100 mg/dL",
                  "low": 0,
                  "high": 100,
                  "displayLow": "0",
                  "displayHigh": "100",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false
                }
              },
              "componentComments": {
                "contentAsString": ""
              }
            },
            {
              "componentInfo": {
                "componentID": "COMP-HDL",
                "name": "HDL Cholesterol",
                "commonName": "HDL Cholesterol",
                "units": "mg/dL"
              },
              "componentResultInfo": {
                "valueText": "35",
                "numericValue": 35,
                "isValueRtf": false,
                "referenceRange": {
                  "formattedReferenceRange": "40 - 60 mg/dL",
                  "low": 40,
                  "high": 60,
                  "displayLow": "40",
                  "displayHigh": "60",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false
                }
              },
              "componentComments": {
                "contentAsString": ""
              }
            },
            {
              "componentInfo": {
                "componentID": "COMP-TRIG",
                "name": "Triglycerides",
                "commonName": "Triglycerides",
                "units": "mg/dL"
              },
              "componentResultInfo": {
                "valueText": "350",
                "numericValue": 350,
                "isValueRtf": false,
                "referenceRange": {
                  "formattedReferenceRange": "0 - 150 mg/dL",
                  "low": 0,
                  "high": 150,
                  "displayLow": "0",
                  "displayHigh": "150",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false
                }
              },
              "componentComments": {
                "contentAsString": ""
              }
            }
          ],
          "studyResult": {
            "narrative": {
              "contentAsString": "",
              "signingInstantTimestamp": ""
            },
            "impression": {
              "contentAsString": "",
              "signingInstantTimestamp": ""
            },
            "addenda": [],

… (truncated; 18279 more characters)
```

</details>

---

### `get_imaging_results`

Imaging result metadata (X-ray, MRI, CT, ultrasound, …) with reports. Entries that have viewable pictures carry an `image_id` — pass that to download_imaging_study to get the actual images.

<details>
<summary><code>mode: raw</code> (42725 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/past-results/GetMultipleHistoricalResultComponents",
      "method": "POST",
      "requestBody": {
        "orderID": "GRP-CBC",
        "selectedComponentIDs": [],
        "isInitialLoad": true,
        "startTime": "",
        "endTime": "",
        "organizationID": "",
        "isCustomFilterEnabled": false,
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "historicalResults": {},
        "orderedComponentIDs": [],
        "reportID": "",
        "shouldShowBedsideActiveView": false
      }
    },
    {
      "path": "/api/past-results/GetMultipleHistoricalResultComponents",
      "method": "POST",
      "requestBody": {
        "orderID": "GRP-CMP",
        "selectedComponentIDs": [],
        "isInitialLoad": true,
        "startTime": "",
        "endTime": "",
        "organizationID": "",
        "isCustomFilterEnabled": false,
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "historicalResults": {},
        "orderedComponentIDs": [],
        "reportID": "",
        "shouldShowBedsideActiveView": false
      }
    },
    {
      "path": "/api/past-results/GetMultipleHistoricalResultComponents",
      "method": "POST",
      "requestBody": {
        "orderID": "GRP-CT",
        "selectedComponentIDs": [],
        "isInitialLoad": true,
        "startTime": "",
        "endTime": "",
        "organizationID": "",
        "isCustomFilterEnabled": false,
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "historicalResults": {},
        "orderedComponentIDs": [],
        "reportID": "",
        "shouldShowBedsideActiveView": false
      }
    },
    {
      "path": "/api/past-results/GetMultipleHistoricalResultComponents",
      "method": "POST",
      "requestBody": {
        "orderID": "GRP-LIPID",
        "selectedComponentIDs": [],
        "isInitialLoad": true,
        "startTime": "",
        "endTime": "",
        "organizationID": "",
        "isCustomFilterEnabled": false,
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "historicalResults": {
          "COMP-CHOL": {
            "oldestResultISO": "2024-01-08T09:00:00",
            "hideGraph": false,
            "showAbnormalFlag": true,
            "historicalResultData": [
              {
                "value": "255",
                "isValueRtf": false,
                "numericValue": 255,
                "referenceRange": {
                  "low": 125,
                  "high": 200,
                  "displayLow": "125",
                  "displayHigh": "200",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "125 - 200 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2024-01-08T09:00:00"
              },
              {
                "value": "268",
                "isValueRtf": false,
                "numericValue": 268,
                "referenceRange": {
                  "low": 125,
                  "high": 200,
                  "displayLow": "125",
                  "displayHigh": "200",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "125 - 200 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2025-01-06T09:00:00"
              },
              {
                "value": "280",
                "isValueRtf": false,
                "numericValue": 280,
                "referenceRange": {
                  "low": 125,
                  "high": 200,
                  "displayLow": "125",
                  "displayHigh": "200",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "125 - 200 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2026-01-10T09:00:00"
              }
            ],
            "componentID": "COMP-CHOL",
            "name": "Total Cholesterol",
            "commonName": "Total Cholesterol",
            "units": "mg/dL"
          },
          "COMP-LDL": {
            "oldestResultISO": "2024-01-08T09:00:00",
            "hideGraph": false,
            "showAbnormalFlag": true,
            "historicalResultData": [
              {
                "value": "170",
                "isValueRtf": false,
                "numericValue": 170,
                "referenceRange": {
                  "low": 0,
                  "high": 100,
                  "displayLow": "0",
                  "displayHigh": "100",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "0 - 100 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2024-01-08T09:00:00"
              },
              {
                "value": "182",
                "isValueRtf": false,
                "numericValue": 182,
                "referenceRange": {
                  "low": 0,
                  "high": 100,
                  "displayLow": "0",
                  "displayHigh": "100",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "0 - 100 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2025-01-06T09:00:00"
              },
              {
                "value": "190",
                "isValueRtf": false,
                "numericValue": 190,
                "referenceRange": {
                  "low": 0,
                  "high": 100,
                  "displayLow": "0",
                  "displayHigh": "100",
                  "lowerBoundExclusive": false,
                  "upperBoundExclusive": false,
                  "formattedReferenceRange": "0 - 100 mg/dL"
                },
                "abnormalFlagCategoryValue": "Unknown",
                "dateISO": "2026-01-10T09:00:00"
              }
            ],
            "componentID": "COMP-LDL",
            "name": "LDL Cholesterol",
            "commonName": "LDL Cholesterol",
            "units": "mg/dL"
          }
        },
        "orderedComponentIDs": [
          "COMP-CHOL",
          "COMP-LDL"
        ],
        "reportID": "",
        "shouldShowBedsideActiveView": false
      }
    },
    {
      "path": "/api/past-results/GetMultipleHistoricalResultComponents",
      "method": "POST",
      "requestBody": {
        "orderID": "GRP-XRAY",
        "selectedComponentIDs": [],
        "isInitialLoad": true,
        "startTime": "",
        "endTime": "",
        "organizationID": "",
        "isCustomFilterEnabled": false,
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "historicalResults": {},
        "orderedComponentIDs": [],
        "reportID": "",
        "shouldShowBedsideActiveView": false
      }
    },
    {
      "path": "/api/report-content/LoadReportContent",
      "method": "POST",
      "requestBody": {
        "reportID": "RPT-IMAGING-001",
        "assumedVariables": {
          "ordId": "ORD-CT-001",
          "ordDat": "ORD-CT-001-DAT"
        },
        "isFullReportPage": false,
        "uniqueClass": "EID-4",
        "nonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "reportContent": "<div class=\"report-content\"><h3>CT Head without Contrast</h3><p>FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons (at least 5).</p></div>",
        "reportCss": "",
        "baseFontSize": 0,
        "stylesheets": []
      }
    },
    {
      "path": "/api/report-content/LoadReportContent",
      "method": "POST",
      "requestBody": {
        "reportID": "RPT-IMAGING-001",
        "assumedVariables": {
          "ordId": "ORD-XRAY-001",
          "ordDat": "ORD-XRAY-001-DAT"
        },
        "isFullReportPage": false,
        "uniqueClass": "EID-4",
        "nonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "reportContent": "<div class=\"report-content\"><h3>XR Skull 2 Views</h3><p>FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons.</p><div data-fdi-context='{\"fdi\":\"FDI-XRAY-001\",\"ord\":\"ORD-XRAY-001\"}'><a href=\"#\">View Images</a></div></div>",
        "reportCss": "",
        "baseFontSize": 0,
        "stylesheets": []
      }
    },
    {
      "path": "/api/test-results/GetDetails",
      "method": "POST",
      "requestBody": {
        "orderKey": "GRP-CBC",
        "organizationID": "",
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "orderName": "Complete Blood Count",
        "key": "RES-CBC",
        "results": [
          {
            "canGenerateLLMSummary": false,
            "feedbackSubmitted": false,
            "isBedsideTablet": false,
            "name": "Complete Blood Count",
            "key": "RES-CBC",
            "showName": false,
            "showDetails": true,
            "orderMetadata": {
              "orderProviderName": "Julius Hibbert, MD",
              "readingProviderName": "",
              "resultTimestampDisplay": "Jan 10, 2026 10:30 AM",
              "prioritizedInstantISO": "2026-01-10T10:30:00",
              "prioritizedInstantDisplay": "Jan 10, 2026 10:30 AM",
              "latestUpdateInstantISO": "2026-01-10T10:30:00",
              "collectionTimestampsDisplay": "Jan 10, 2026 9:00 AM",
              "specimensDisplay": "Blood",
              "resultStatus": "Final",
              "resultingLab": {
                "name": "Springfield General Hospital Lab",
                "address": [
                  "123 Main Street",
                  "Springfield, NT 49007"
                ],
                "phoneNumber": "(555) 636-3000",
                "labDirector": "Julius Hibbert, MD",
                "cliaNumber": "",
                "accreditationType": ""
              },
              "resultType": "LAB",
              "read": "Read",
              "associatedDiagnoses": []
            },
            "resultComponents": [
              {
                "componentInfo": {
                  "componentID": "COMP-WBC",
                  "name": "White Blood Cell Count",
                  "commonName": "WBC",
                  "units": "K/uL"
                },
                "componentResultInfo": {
                  "value": "6.8",
                  "isValueRtf": false,
                  "numericValue": 6.8,
                  "referenceRange": {
                    "low": 4,
                    "high": 11,
                    "displayLow": "4.0",
                    "displayHigh": "11.0",
                    "lowerBoundExclusive": false,
                    "upperBoundExclusive": false,
                    "formattedReferenceRange": "4.0 - 11.0 K/uL"
                  },
                  "abnormalFlagCategoryValue": "Unknown"
                },
                "componentComments": {
                  "isRTF": false,
                  "hasContent": false,
                  "contentAsString": "",
                  "contentAsHtml": ""
                }
              },
              {
                "componentInfo": {
                  "componentID": "COMP-RBC",
                  "na
… (truncated; 60365 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (6090 chars)</summary>

## orders (2)

### orders 1

- **index**: 0
- **image_id**: eyJmZGkiOiJGREktWFJBWS0wMDEiLCJvcmQiOiJPUkQtWFJBWS0wMDEifQ
- **hasViewableImages**: true
- **isImagingByName**: true
- **isImagingByContent**: true
- **orderName**: XR Skull 2 Views
- **key**: RES-XRAY
- **isInpatient**: false
- **isEDVisit**: false
- **formattedAdmitDate**: (empty)
- **formattedDischargeDate**: (empty)

#### results (1)

##### results 1

- **name**: XR Skull 2 Views
- **key**: RES-XRAY
- **isAbnormal**: false
- **hasComment**: false
- **warningType**: (empty)
- **warningMessage**: (empty)

###### orderMetadata

- **prioritizedInstantISO**: 2025-08-05T11:00:00
- **prioritizedInstantDisplay**: Aug 5, 2025 11:00 AM
- **resultTimestampDisplay**: Aug 5, 2025 11:00 AM
- **latestUpdateInstantISO**: 2025-08-05T11:00:00
- **collectionTimestampsDisplay**: Aug 5, 2025 10:00 AM
- **specimensDisplay**: (empty)
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD
- **authorizingProviderName**: (none)
- **readingProviderName**: Julius Hibbert, MD
- **resultType**: IMAGING
- **associatedDiagnoses**: (none)

###### resultingLab

- **name**: Springfield General Hospital Radiology
- **address**: 123 Main Street, Springfield, NT 49007
- **phoneNumber**: (555) 636-3000
- **labDirector**: Julius Hibbert, MD
- **cliaNumber**: (empty)
- **accreditationType**: (empty)
- **resultComponents**: (none)

###### studyResult

###### narrative

- **contentAsString**: FINDINGS: Calvarium is intact. Multiple radiopaque foreign bodies identified within the cranial vault consistent with crayon-shaped objects (at least 5). No acute fracture. No intracranial hemorrhage. Sella turcica is normal.
- **signingInstantTimestamp**: 2025-08-05T11:00:00Z

###### impression

- **contentAsString**: IMPRESSION: Multiple crayon-shaped foreign bodies within the cranial vault. Clinical correlation recommended. Consider neurosurgical consultation for foreign body removal. Patient states he has had crayons in his brain since childhood.
- **signingInstantTimestamp**: 2025-08-05T11:00:00Z
- **addenda**: (none)
- **transcriptions**: (none)
- **ecgDiagnosis**: (none)
- **hasStudyContent**: true
- **isFullResultText**: false
- **isCupidAddendum**: (none)

###### resultNote

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)

###### resultLetter

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)
- **providerComments**: (none)

###### reportDetails

- **reportID**: RPT-IMAGING-001
- **isDownloadablePDFReport**: false
- **reportContentText**:

XR Skull 2 Views  
  
FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons.  
  
View Images

###### imageStudies (1)

| studyDescription | modality | studyDate | numberOfImages |
| - | - | - | - |
| XR Skull 2 Views | CR | 2025-08-05 | 2 |
- **scans**: (none)

###### fdiLink

- **redirectUrl**: (none)

#### historicalResults

(empty)

### orders 2

- **index**: 1
- **image_id**: eyJmZGkiOiJGREktQ1QtMDAxIiwib3JkIjoiT1JELUNULTAwMSJ9
- **hasViewableImages**: true
- **isImagingByName**: true
- **isImagingByContent**: true
- **orderName**: CT Head without Contrast
- **key**: RES-CT
- **isInpatient**: false
- **isEDVisit**: false
- **formattedAdmitDate**: (empty)
- **formattedDischargeDate**: (empty)

#### results (1)

##### results 1

- **name**: CT Head without Contrast
- **key**: RES-CT
- **isAbnormal**: false
- **hasComment**: false
- **warningType**: (empty)
- **warningMessage**: (empty)

###### orderMetadata

- **prioritizedInstantISO**: 2025-09-15T15:00:00
- **prioritizedInstantDisplay**: Sep 15, 2025 3:00 PM
- **resultTimestampDisplay**: Sep 15, 2025 3:00 PM
- **latestUpdateInstantISO**: 2025-09-15T15:00:00
- **collectionTimestampsDisplay**: Sep 15, 2025 2:30 PM
- **specimensDisplay**: (empty)
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD
- **authorizingProviderName**: (none)
- **readingProviderName**: Julius Hibbert, MD
- **resultType**: IMAGING
- **associatedDiagnoses**: (none)

###### resultingLab

- **name**: Springfield General Hospital Radiology
- **address**: 123 Main Street, Springfield, NT 49007
- **phoneNumber**: (555) 636-3000
- **labDirector**: Julius Hibbert, MD
- **cliaNumber**: (empty)
- **accreditationType**: (empty)
- **resultComponents**: (none)

###### studyResult

###### narrative

- **contentAsString**: FINDINGS: CT of the head without contrast. Multiple radiopaque foreign bodies identified within the cranial vault, consistent with crayon-shaped objects (at least 5 individual crayons). No acute intracranial hemorrhage. No midline shift. Ventricles are normal in size and configuration. Gray-white matter differentiation is preserved. No acute fracture identified.
- **signingInstantTimestamp**: 2025-09-15T15:00:00Z

###### impression

- **contentAsString**: IMPRESSION: 1. Multiple crayon-shaped foreign bodies within the cranial vault, unchanged from prior X-ray. 2. No acute intracranial abnormality. 3. Recommend continued monitoring. Patient declines surgical removal stating "the crayons keep me creative."
- **signingInstantTimestamp**: 2025-09-15T15:00:00Z
- **addenda**: (none)
- **transcriptions**: (none)
- **ecgDiagnosis**: (none)
- **hasStudyContent**: true
- **isFullResultText**: false
- **isCupidAddendum**: (none)

###### resultNote

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)

###### resultLetter

- **contentAsString**: (empty)
- **signingInstantTimestamp**: (empty)
- **providerComments**: (none)

###### reportDetails

- **reportID**: RPT-IMAGING-001
- **isDownloadablePDFReport**: false
- **reportContentText**:

CT Head without Contrast  
  
FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons (at least 5).

###### imageStudies (1)

| studyDescription | modality | studyDate | numberOfImages |
| - | - | - | - |
| CT Head without Contrast | CT | 2025-09-15 | 9 |
- **scans**: (none)

###### fdiLink

- **redirectUrl**: /Extensibility/Redirection/FdiRedirection?fdi=FDI-CT-001&ord=ORD-CT-001

#### historicalResults

(empty)

</details>

<details>
<summary><code>mode: concise</code> (2823 chars)</summary>

## orders (2)

### orders 1

- **index**: 0
- **image_id**: eyJmZGkiOiJGREktWFJBWS0wMDEiLCJvcmQiOiJPUkQtWFJBWS0wMDEifQ
- **hasViewableImages**: true
- **orderName**: XR Skull 2 Views

#### results (1)

##### results 1

- **name**: XR Skull 2 Views
- **prioritizedInstantISO**: 2025-08-05T11:00:00
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD
- **resultComponents**: (none)
- **narrative**: FINDINGS: Calvarium is intact. Multiple radiopaque foreign bodies identified within the cranial vault consistent with crayon-shaped objects (at least 5). No acute fracture. No intracranial hemorrhage. Sella turcica is normal.
- **impression**: IMPRESSION: Multiple crayon-shaped foreign bodies within the cranial vault. Clinical correlation recommended. Consider neurosurgical consultation for foreign body removal. Patient states he has had crayons in his brain since childhood.
- **addenda**: (none)
- **resultNote**: (empty)
- **resultLetter**: (empty)
- **reportContentText**:

XR Skull 2 Views  
  
FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons.  
  
View Images

- **scans**: (none)

###### imageStudies (1)

| studyDescription | modality | studyDate | numberOfImages |
| - | - | - | - |
| XR Skull 2 Views | CR | 2025-08-05 | 2 |

#### historicalResults

(empty)

### orders 2

- **index**: 1
- **image_id**: eyJmZGkiOiJGREktQ1QtMDAxIiwib3JkIjoiT1JELUNULTAwMSJ9
- **hasViewableImages**: true
- **orderName**: CT Head without Contrast

#### results (1)

##### results 1

- **name**: CT Head without Contrast
- **prioritizedInstantISO**: 2025-09-15T15:00:00
- **resultStatus**: Final
- **orderProviderName**: Julius Hibbert, MD
- **resultComponents**: (none)
- **narrative**: FINDINGS: CT of the head without contrast. Multiple radiopaque foreign bodies identified within the cranial vault, consistent with crayon-shaped objects (at least 5 individual crayons). No acute intracranial hemorrhage. No midline shift. Ventricles are normal in size and configuration. Gray-white matter differentiation is preserved. No acute fracture identified.
- **impression**: IMPRESSION: 1. Multiple crayon-shaped foreign bodies within the cranial vault, unchanged from prior X-ray. 2. No acute intracranial abnormality. 3. Recommend continued monitoring. Patient declines surgical removal stating "the crayons keep me creative."
- **addenda**: (none)
- **resultNote**: (empty)
- **resultLetter**: (empty)
- **reportContentText**:

CT Head without Contrast  
  
FINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons (at least 5).

- **scans**: (none)

###### imageStudies (1)

| studyDescription | modality | studyDate | numberOfImages |
| - | - | - | - |
| CT Head without Contrast | CT | 2025-09-15 | 9 |

#### historicalResults

(empty)

</details>

<details>
<summary><code>mode: json</code> (5210 chars)</summary>

```json
{
  "orders": [
    {
      "index": 0,
      "image_id": "eyJmZGkiOiJGREktWFJBWS0wMDEiLCJvcmQiOiJPUkQtWFJBWS0wMDEifQ",
      "hasViewableImages": true,
      "isImagingByName": true,
      "isImagingByContent": true,
      "orderName": "XR Skull 2 Views",
      "key": "RES-XRAY",
      "isInpatient": false,
      "isEDVisit": false,
      "formattedAdmitDate": "",
      "formattedDischargeDate": "",
      "results": [
        {
          "name": "XR Skull 2 Views",
          "key": "RES-XRAY",
          "isAbnormal": false,
          "hasComment": false,
          "warningType": "",
          "warningMessage": "",
          "orderMetadata": {
            "prioritizedInstantISO": "2025-08-05T11:00:00",
            "prioritizedInstantDisplay": "Aug 5, 2025 11:00 AM",
            "resultTimestampDisplay": "Aug 5, 2025 11:00 AM",
            "latestUpdateInstantISO": "2025-08-05T11:00:00",
            "collectionTimestampsDisplay": "Aug 5, 2025 10:00 AM",
            "specimensDisplay": "",
            "resultStatus": "Final",
            "orderProviderName": "Julius Hibbert, MD",
            "authorizingProviderName": null,
            "readingProviderName": "Julius Hibbert, MD",
            "resultType": "IMAGING",
            "associatedDiagnoses": [],
            "resultingLab": {
              "name": "Springfield General Hospital Radiology",
              "address": [
                "123 Main Street",
                "Springfield, NT 49007"
              ],
              "phoneNumber": "(555) 636-3000",
              "labDirector": "Julius Hibbert, MD",
              "cliaNumber": "",
              "accreditationType": ""
            }
          },
          "resultComponents": [],
          "studyResult": {
            "narrative": {
              "contentAsString": "FINDINGS: Calvarium is intact. Multiple radiopaque foreign bodies identified within the cranial vault consistent with crayon-shaped objects (at least 5). No acute fracture. No intracranial hemorrhage. Sella turcica is normal.",
              "signingInstantTimestamp": "2025-08-05T11:00:00Z"
            },
            "impression": {
              "contentAsString": "IMPRESSION: Multiple crayon-shaped foreign bodies within the cranial vault. Clinical correlation recommended. Consider neurosurgical consultation for foreign body removal. Patient states he has had crayons in his brain since childhood.",
              "signingInstantTimestamp": "2025-08-05T11:00:00Z"
            },
            "addenda": [],
            "transcriptions": [],
            "ecgDiagnosis": [],
            "hasStudyContent": true,
            "isFullResultText": false,
            "isCupidAddendum": null
          },
          "resultNote": {
            "contentAsString": "",
            "signingInstantTimestamp": ""
          },
          "resultLetter": {
            "contentAsString": "",
            "signingInstantTimestamp": ""
          },
          "providerComments": [],
          "reportDetails": {
            "reportID": "RPT-IMAGING-001",
            "isDownloadablePDFReport": false
          },
          "reportContentText": "XR Skull 2 Views\n\nFINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons.\n\nView Images",
          "imageStudies": [
            {
              "studyDescription": "XR Skull 2 Views",
              "modality": "CR",
              "studyDate": "2025-08-05",
              "numberOfImages": 2
            }
          ],
          "scans": [],
          "fdiLink": {
            "redirectUrl": null
          }
        }
      ],
      "historicalResults": {}
    },
    {
      "index": 1,
      "image_id": "eyJmZGkiOiJGREktQ1QtMDAxIiwib3JkIjoiT1JELUNULTAwMSJ9",
      "hasViewableImages": true,
      "isImagingByName": true,
      "isImagingByContent": true,
      "orderName": "CT Head without Contrast",
      "key": "RES-CT",
      "isInpatient": false,
      "isEDVisit": false,
      "formattedAdmitDate": "",
      "formattedDischargeDate": "",
      "results": [
        {
          "name": "CT Head without Contrast",
          "key": "RES-CT",
          "isAbnormal": false,
          "hasComment": false,
          "warningType": "",
          "warningMessage": "",
          "orderMetadata": {
            "prioritizedInstantISO": "2025-09-15T15:00:00",
            "prioritizedInstantDisplay": "Sep 15, 2025 3:00 PM",
            "resultTimestampDisplay": "Sep 15, 2025 3:00 PM",
            "latestUpdateInstantISO": "2025-09-15T15:00:00",
            "collectionTimestampsDisplay": "Sep 15, 2025 2:30 PM",
            "specimensDisplay": "",
            "resultStatus": "Final",
            "orderProviderName": "Julius Hibbert, MD",
            "authorizingProviderName": null,
            "readingProviderName": "Julius Hibbert, MD",
            "resultType": "IMAGING",
            "associatedDiagnoses": [],
            "resultingLab": {
              "name": "Springfield General Hospital Radiology",
              "address": [
                "123 Main Street",
                "Springfield, NT 49007"
              ],
              "phoneNumber": "(555) 636-3000",
              "labDirector": "Julius Hibbert, MD",
              "cliaNumber": "",
              "accreditationType": ""
            }
          },
          "resultComponents": [],
          "studyResult": {
            "narrative": {
              "contentAsString": "FINDINGS: CT of the head without contrast. Multiple radiopaque foreign bodies identified within the cranial vault, consistent with crayon-shaped objects (at least 5 individual crayons). No acute intracranial hemorrhage. No midline shift. Ventricles are normal in size and configuration. Gray-white matter differentiation is preserved. No acute fracture identified.",
              "signingInstantTimestamp": "2025-09-15T15:00:00Z"
            },
            "impression": {
              "contentAsString": "IMPRESSION: 1. Multiple crayon-shaped foreign bodies within the cranial vault, unchanged from prior X-ray. 2. No acute intracranial abnormality. 3. Recommend continued monitoring. Patient declines surgical removal stating \"the crayons keep me creative.\"",
              "signingInstantTimestamp": "2025-09-15T15:00:00Z"
            },
            "addenda": [],
            "transcriptions": [],
            "ecgDiagnosis": [],
            "hasStudyContent": true,
            "isFullResultText": false,
            "isCupidAddendum": null
          },
          "resultNote": {
            "contentAsString": "",
            "signingInstantTimestamp": ""
          },
          "resultLetter": {
            "contentAsString": "",
            "signingInstantTimestamp": ""
          },
          "providerComments": [],
          "reportDetails": {
            "reportID": "RPT-IMAGING-001",
            "isDownloadablePDFReport": false
          },
          "reportContentText": "CT Head without Contrast\n\nFINDINGS: Multiple radiopaque foreign bodies within cranial vault consistent with crayons (at least 5).",
          "imageStudies": [
            {
              "studyDescription": "CT Head without Contrast",
              "modality": "CT",
              "studyDate": "2025-09-15",
              "numberOfImages": 9
            }
          ],
          "scans": [],
          "fdiLink": {
            "redirectUrl": "/Extensibility/Redirection/FdiRedirection?fdi=FDI-CT-001&ord=ORD-CT-001"
          }
        }
      ],
      "historicalResults": {}
    }
  ]
}
```

</details>

---

### `get_messages`

Every conversation in the inbox: its id, subject, who it is with, when the latest message arrived, and whether it is unread, urgent or has attachments. The messages themselves come from get_message_thread.

<details>
<summary><code>mode: raw</code> (67450 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/conversations/GetConversationList",
      "method": "POST",
      "requestBody": {
        "tag": 1,
        "localLoadParams": {
          "loadStartInstantISO": "",
          "loadEndInstantISO": "",
          "pagingInfo": 1
        },
        "externalLoadParams": {},
        "searchQuery": "",
        "PageNonce": ""
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "legacyXUnreadCount": 0,
        "conversations": [
          {
            "contexts": [],
            "subject": "Weight Management Follow-up",
            "tags": {
              "Messages": false,
              "Unread": false
            },
            "previewText": "Homer, we discussed your weight loss goals...",
            "hasAttachments": false,
            "hasTasks": false,
            "hasUrgentMsgs": false,
            "legacyMessageDetailsUrl": "",
            "audience": [
              {
                "name": "Julius Hibbert, MD"
              }
            ],
            "hasLoadAllUsers": false,
            "allowBulkActions": false,
            "hthId": "CONV-001",
            "messages": [
              {
                "wmgId": "MSG-001",
                "isUnread": false,
                "deliveryInstantISO": "2026-01-10T14:30:00Z",
                "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">Homer, as we discussed during your visit, I strongly recommend reducing your donut intake to no more than 3 per day.</span></div>\r\n<div data-paragraph=\"2\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">&nbsp;</span></div>\r\n<div data-paragraph=\"3\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">Your cholesterol levels are concerning.</span></div></div>",
                "author": {
                  "displayName": "",
                  "empKey": "PROV-HIBBERT"
                },
                "attachments": [],
                "tasks": [],
                "suggestedActions": []
              },
              {
                "wmgId": "MSG-002",
                "isUnread": false,
                "deliveryInstantISO": "2026-01-10T15:45:00Z",
                "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">But doc, donuts are a food group! Can't I just take more pills instead?</span></div></div>",
                "author": {
                  "displayName": "",
                  "empKey": "",
                  "wprKey": "WPR-HOMER"
                },
                "attachments": [],
                "tasks": [],
                "suggestedActions": []
              },
              {
                "wmgId": "MSG-003",
                "isUnread": false,
                "deliveryInstantISO": "2026-01-11T09:00:00Z",
                "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">No Homer, that's not how it works. Let's schedule a nutritionist appointment. I'm also referring you to a weight management program.</span></div></div>",
                "author": {
                  "displayName": "",
                  "empKey": "PROV-HIBBERT"
                },
                "attachments": [],
                "tasks": [],
                "suggestedActions": []
              }
            ],
            "hasMoreMessages": false,
            "messageType": "",
            "userKeys": [
              "PROV-HIBBERT"
            ],
            "userOverrideNames": {},
            "maskedUserNames": [],
            "showOtherViewersOption": false,
            "viewerKeys": [
              "WPR-HOMER"
            ],
            "organizationId": ""
          },
          {
            "contexts": [],
            "subject": "Discount Surgery Consultation",
            "tags": {
              "Messages": false,
              "Unread": false
            },
            "previewText": "Hi-Everybody! I have great news about...",
            "hasAttachments": true,
            "hasTasks": false,
            "hasUrgentMsgs": false,
            "legacyMessageDetailsUrl": "",
            "audience": [
              {
                "name": "Nick Riviera, MD"
              }
            ],
            "hasLoadAllUsers": false,
            "allowBulkActions": false,
            "hthId": "CONV-002",
            "messages": [
              {
                "wmgId": "MSG-004",
                "isUnread": false,
                "deliveryInstantISO": "2025-12-15T10:00:00Z",
                "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">Hi-Everybody! I have great news about a new discount liposuction &amp; lap-band procedure. Only $29.95! Results may vary.</span></div></div>",
                "author": {
                  "displayName": "",
                  "empKey": "PROV-NICK"
                },
                "attachments": [],
                "tasks": [],
                "suggestedActions": []
              },
              {
                "wmgId": "MSG-005",
                "isUnread": false,
                "deliveryInstantISO": "2025-12-15T11:30:00Z",
                "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">Woohoo! Sign me up, Dr. Nick! That's cheaper than a month of donuts!</span></div></div>",
                "author": {
                  "displayName": "",
                  "empKey": "",
                  "wprKey": "WPR-HOMER"
                },
                "attachments": [],
                "tasks": [],
                "suggestedActions": []
              },
              {
                "wmgId": "MSG-006",
                "isUnread": false,
                "deliveryInstantISO": "2025-12-16T08:05:00Z",
                "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">Attached my insurance card and the coverage letter, as requested.</span></div></div>",
                "author": {
                  "displayName": "",
                  "empKey": "",
                  "wprKey": "WPR-HOMER"
                },
                "attachments": [
                  {
                    "type": 2,
                    "dcsId": "WP-DCS-COVERAGE",
                    "etxId": "",
                    "name": "proof of coverage.pdf",
                    "fileExtension": "PDF",
                    "legacyUrlForCommunityJump": "",
                    "organizationId": ""
                  },
                  {
                    "type": 2,
                    "dcsId": "WP-DCS-CARD",
                    "etxId": "",
                    "name": "insurance card.png",
                    "fileExtension": "PNG",
                    "legacyUrlForCommunityJump": "",
                    "organizationId": ""
                  }
                ],
                "tasks": [],
                "suggestedActions": []
              }
            ],
            "hasMoreMessages": false,
            "messageType": "",
            "userKeys": [
              "PROV-NICK"
            ],
            "userOverrideNames": {},
            "maskedUserNames": [],
            "showOtherViewersOption": false,
            "viewerKeys": [
              "WPR-HOMER"
            ],
            "organizationId": ""
          },
          {
            "contexts": [],
            "subject": "Question about my bill",
            "tags": {
              "Messages": false,
              "Unread": false
            },
            "previewText": "Thank you for contacting Patient Services...",
            "hasAttachments": false,
            "hasTasks": false,
            "hasUrgentMsgs": false,
            "legacyMessageDetailsUrl": "",
            "audience": [
              {
                "name": "Springfield General Patient Services"
              }
            ],
            "hasLoadAllUsers": false,
            "allowBulkActions": false,
            "hthId": "CONV-004",
            "messages": [
              {
                "wmgId": "MSG-020",
                "isUnread": false,
                "deliveryInstantISO": "2025-11-20T10:00:00Z",
                "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">Why was I charged twice for the same visit?</span></div></div>",
                "author": {
                  "displayName": "",
                  "empKey": "",
                  "wprKey": "WPR-HOMER"
                },
                "attachments": [],
                "tasks": [],
                "suggestedActions": []
              },
              {
                "wmgId": "MSG-021",
                "isUnread": false,
                "deliveryInstantISO": "2025-11-21T14:00:00Z",
                "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">Thank you for contacting Patient Services. The duplicate charge has been removed from your account.</span></div></div>",
                "author": {
                  "displayName": "",
                  "empKey": "PROV-CUSTSVC"
                },
                "attachments": [],
                "tasks": [],
                "suggestedActions": []
              }
            ],
            "hasMoreMessages": false,
            "messageType": "14",
            "userKeys": [
              "PROV-CUSTSVC"
            ],
            "userOverrideNames": {},
            "maskedUserNames": [],
            "showOtherViewersOption": false,
            "viewerKeys": [
              "WPR-HOMER"
            ],
            "organizationId": ""
          },
          {
            "contexts": [],
            "subject": "Back pain after the bowling tournament",
            "tags": {
              "Messages": false,
              "Unread": false
            },
            "previewText": "Following up on the imaging we ordered...",
            "hasAttachments": false,
            "hasTasks": false,
            "hasUrgentMsgs": false,
            "legacyMessageDetailsUrl": "",
            "audience": [
              {
                "name": "Julius Hibbert, MD"
              }
            ],
            "hasLoadAllUsers": false,
            "allowBulkActions": false,
            "hthId": "CONV-003",
            "messages": [
              {
                "wmgId": "MSG-013",
                "isUnread": false,
                "deliveryInstantISO": "2025-11-02T16:20:00Z",
                "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">Let's get imaging. I have placed the order; the de
… (truncated; 96574 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (55469 chars)</summary>

- **legacyXUnreadCount**: 0
- **truncated**: false

## conversations (52)

### conversations 1

- **hthId**: CONV-001
- **subject**: Weight Management Follow-up

#### audience (1)

| name |
| - |
| Julius Hibbert, MD |
- **audienceNames**: Julius Hibbert, MD
- **latestMessageInstantISO**: 2026-01-11T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: Homer, we discussed your weight loss goals...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (3)

##### messages 1

- **wmgId**: MSG-001
- **deliveryInstantISO**: 2026-01-10T14:30:00Z
- **senderName**: Julius Hibbert, MD
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**:

Homer, as we discussed during your visit, I strongly recommend reducing your donut intake to no more than 3 per day.  
  
Your cholesterol levels are concerning.

###### author

- **empKey**: PROV-HIBBERT
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

##### messages 2

- **wmgId**: MSG-002
- **deliveryInstantISO**: 2026-01-10T15:45:00Z
- **senderName**: Homer Simpson
- **isFromPatient**: true
- **isUnread**: false
- **bodyText**: But doc, donuts are a food group! Can't I just take more pills instead?

###### author

- **empKey**: (empty)
- **wprKey**: WPR-HOMER
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

##### messages 3

- **wmgId**: MSG-003
- **deliveryInstantISO**: 2026-01-11T09:00:00Z
- **senderName**: Julius Hibbert, MD
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: No Homer, that's not how it works. Let's schedule a nutritionist appointment. I'm also referring you to a weight management program.

###### author

- **empKey**: PROV-HIBBERT
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 2

- **hthId**: CONV-002
- **subject**: Discount Surgery Consultation

#### audience (1)

| name |
| - |
| Nick Riviera, MD |
- **audienceNames**: Nick Riviera, MD
- **latestMessageInstantISO**: 2025-12-16T08:05:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: Hi-Everybody! I have great news about...
- **hasAttachments**: true
- **hasTasks**: false
- **messageType**: (empty)

#### messages (3)

##### messages 1

- **wmgId**: MSG-004
- **deliveryInstantISO**: 2025-12-15T10:00:00Z
- **senderName**: Nick Riviera, MD
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: Hi-Everybody! I have great news about a new discount liposuction & lap-band procedure. Only $29.95! Results may vary.

###### author

- **empKey**: PROV-NICK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

##### messages 2

- **wmgId**: MSG-005
- **deliveryInstantISO**: 2025-12-15T11:30:00Z
- **senderName**: Homer Simpson
- **isFromPatient**: true
- **isUnread**: false
- **bodyText**: Woohoo! Sign me up, Dr. Nick! That's cheaper than a month of donuts!

###### author

- **empKey**: (empty)
- **wprKey**: WPR-HOMER
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

##### messages 3

- **wmgId**: MSG-006
- **deliveryInstantISO**: 2025-12-16T08:05:00Z
- **senderName**: Homer Simpson
- **isFromPatient**: true
- **isUnread**: false
- **bodyText**: Attached my insurance card and the coverage letter, as requested.

###### author

- **empKey**: (empty)
- **wprKey**: WPR-HOMER

###### attachments (2)

| name | fileExtension | dcsId | type |
| - | - | - | - |
| proof of coverage.pdf | PDF | WP-DCS-COVERAGE | 2 |
| insurance card.png | PNG | WP-DCS-CARD | 2 |
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 3

- **hthId**: CONV-004
- **subject**: Question about my bill

#### audience (1)

| name |
| - |
| Springfield General Patient Services |
- **audienceNames**: Springfield General Patient Services
- **latestMessageInstantISO**: 2025-11-21T14:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: Thank you for contacting Patient Services...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: 14

#### messages (2)

##### messages 1

- **wmgId**: MSG-020
- **deliveryInstantISO**: 2025-11-20T10:00:00Z
- **senderName**: Homer Simpson
- **isFromPatient**: true
- **isUnread**: false
- **bodyText**: Why was I charged twice for the same visit?

###### author

- **empKey**: (empty)
- **wprKey**: WPR-HOMER
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

##### messages 2

- **wmgId**: MSG-021
- **deliveryInstantISO**: 2025-11-21T14:00:00Z
- **senderName**: Springfield General Patient Services
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: Thank you for contacting Patient Services. The duplicate charge has been removed from your account.

###### author

- **empKey**: PROV-CUSTSVC
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 4

- **hthId**: CONV-003
- **subject**: Back pain after the bowling tournament

#### audience (1)

| name |
| - |
| Julius Hibbert, MD |
- **audienceNames**: Julius Hibbert, MD
- **latestMessageInstantISO**: 2025-11-07T11:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: true
- **previewText**: Following up on the imaging we ordered...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (5)

##### messages 1

- **wmgId**: MSG-013
- **deliveryInstantISO**: 2025-11-02T16:20:00Z
- **senderName**: Julius Hibbert, MD
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: Let's get imaging. I have placed the order; the department will reach out to schedule.

###### author

- **empKey**: PROV-HIBBERT
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

##### messages 2

- **wmgId**: MSG-014
- **deliveryInstantISO**: 2025-11-03T09:05:00Z
- **senderName**: Springfield Spine Clinic
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: We have openings Thursday morning and Friday afternoon. Which works better?

###### author

- **empKey**: PROV-MONROE
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

##### messages 3

- **wmgId**: MSG-015
- **deliveryInstantISO**: 2025-11-03T09:40:00Z
- **senderName**: Homer Simpson
- **isFromPatient**: true
- **isUnread**: false
- **bodyText**: Friday afternoon. Thursday is donut day at the plant.

###### author

- **empKey**: (empty)
- **wprKey**: WPR-HOMER
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

##### messages 4

- **wmgId**: MSG-016
- **deliveryInstantISO**: 2025-11-03T10:12:00Z
- **senderName**: Springfield Spine Clinic
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: Booked for Friday at 2:00 PM. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-MONROE
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

##### messages 5

- **wmgId**: MSG-017
- **deliveryInstantISO**: 2025-11-07T11:00:00Z
- **senderName**: Julius Hibbert, MD
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: Imaging looks reassuring. Keep moving gently and follow up if the pain worsens.

###### author

- **empKey**: PROV-HIBBERT
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 5

- **hthId**: CONV-100
- **subject**: Appointment reminder 1

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-10-27T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1000
- **deliveryInstantISO**: 2025-10-27T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 1 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 6

- **hthId**: CONV-101
- **subject**: Appointment reminder 2

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-10-20T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1001
- **deliveryInstantISO**: 2025-10-20T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 2 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 7

- **hthId**: CONV-102
- **subject**: Appointment reminder 3

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-10-13T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1002
- **deliveryInstantISO**: 2025-10-13T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 3 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 8

- **hthId**: CONV-103
- **subject**: Appointment reminder 4

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-10-06T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1003
- **deliveryInstantISO**: 2025-10-06T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 4 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 9

- **hthId**: CONV-104
- **subject**: Appointment reminder 5

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-09-29T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1004
- **deliveryInstantISO**: 2025-09-29T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 5 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 10

- **hthId**: CONV-105
- **subject**: Appointment reminder 6

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-09-22T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1005
- **deliveryInstantISO**: 2025-09-22T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 6 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 11

- **hthId**: CONV-106
- **subject**: Appointment reminder 7

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-09-15T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1006
- **deliveryInstantISO**: 2025-09-15T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 7 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 12

- **hthId**: CONV-107
- **subject**: Appointment reminder 8

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-09-08T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1007
- **deliveryInstantISO**: 2025-09-08T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 8 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 13

- **hthId**: CONV-108
- **subject**: Appointment reminder 9

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-09-01T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1008
- **deliveryInstantISO**: 2025-09-01T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 9 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 14

- **hthId**: CONV-109
- **subject**: Appointment reminder 10

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-08-25T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1009
- **deliveryInstantISO**: 2025-08-25T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 10 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 15

- **hthId**: CONV-110
- **subject**: Appointment reminder 11

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-08-18T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1010
- **deliveryInstantISO**: 2025-08-18T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 11 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 16

- **hthId**: CONV-111
- **subject**: Appointment reminder 12

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-08-11T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1011
- **deliveryInstantISO**: 2025-08-11T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 12 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 17

- **hthId**: CONV-112
- **subject**: Appointment reminder 13

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-08-04T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1012
- **deliveryInstantISO**: 2025-08-04T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 13 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 18

- **hthId**: CONV-113
- **subject**: Appointment reminder 14

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-07-28T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1013
- **deliveryInstantISO**: 2025-07-28T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 14 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 19

- **hthId**: CONV-114
- **subject**: Appointment reminder 15

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-07-21T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1014
- **deliveryInstantISO**: 2025-07-21T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 15 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 20

- **hthId**: CONV-115
- **subject**: Appointment reminder 16

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-07-14T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1015
- **deliveryInstantISO**: 2025-07-14T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 16 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 21

- **hthId**: CONV-116
- **subject**: Appointment reminder 17

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-07-07T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1016
- **deliveryInstantISO**: 2025-07-07T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 17 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 22

- **hthId**: CONV-117
- **subject**: Appointment reminder 18

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-06-30T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1017
- **deliveryInstantISO**: 2025-06-30T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 18 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 23

- **hthId**: CONV-118
- **subject**: Appointment reminder 19

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-06-23T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1018
- **deliveryInstantISO**: 2025-06-23T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 19 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 24

- **hthId**: CONV-119
- **subject**: Appointment reminder 20

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-06-16T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1019
- **deliveryInstantISO**: 2025-06-16T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 20 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 25

- **hthId**: CONV-120
- **subject**: Appointment reminder 21

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-06-09T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1020
- **deliveryInstantISO**: 2025-06-09T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 21 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 26

- **hthId**: CONV-121
- **subject**: Appointment reminder 22

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-06-02T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1021
- **deliveryInstantISO**: 2025-06-02T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 22 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 27

- **hthId**: CONV-122
- **subject**: Appointment reminder 23

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-05-26T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1022
- **deliveryInstantISO**: 2025-05-26T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 23 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 28

- **hthId**: CONV-123
- **subject**: Appointment reminder 24

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-05-19T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1023
- **deliveryInstantISO**: 2025-05-19T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 24 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 29

- **hthId**: CONV-124
- **subject**: Appointment reminder 25

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-05-12T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1024
- **deliveryInstantISO**: 2025-05-12T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 25 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 30

- **hthId**: CONV-125
- **subject**: Appointment reminder 26

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-05-05T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1025
- **deliveryInstantISO**: 2025-05-05T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 26 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 31

- **hthId**: CONV-126
- **subject**: Appointment reminder 27

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-04-28T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1026
- **deliveryInstantISO**: 2025-04-28T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 27 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 32

- **hthId**: CONV-127
- **subject**: Appointment reminder 28

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-04-21T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1027
- **deliveryInstantISO**: 2025-04-21T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 28 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 33

- **hthId**: CONV-128
- **subject**: Appointment reminder 29

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-04-14T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1028
- **deliveryInstantISO**: 2025-04-14T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 29 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 34

- **hthId**: CONV-129
- **subject**: Appointment reminder 30

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-04-07T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1029
- **deliveryInstantISO**: 2025-04-07T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 30 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 35

- **hthId**: CONV-130
- **subject**: Appointment reminder 31

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-03-31T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1030
- **deliveryInstantISO**: 2025-03-31T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 31 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 36

- **hthId**: CONV-131
- **subject**: Appointment reminder 32

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-03-24T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1031
- **deliveryInstantISO**: 2025-03-24T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 32 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 37

- **hthId**: CONV-132
- **subject**: Appointment reminder 33

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-03-17T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1032
- **deliveryInstantISO**: 2025-03-17T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 33 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 38

- **hthId**: CONV-133
- **subject**: Appointment reminder 34

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-03-10T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1033
- **deliveryInstantISO**: 2025-03-10T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 34 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 39

- **hthId**: CONV-134
- **subject**: Appointment reminder 35

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-03-03T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1034
- **deliveryInstantISO**: 2025-03-03T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 35 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 40

- **hthId**: CONV-135
- **subject**: Appointment reminder 36

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-02-24T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1035
- **deliveryInstantISO**: 2025-02-24T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 36 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 41

- **hthId**: CONV-136
- **subject**: Appointment reminder 37

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-02-17T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1036
- **deliveryInstantISO**: 2025-02-17T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 37 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 42

- **hthId**: CONV-137
- **subject**: Appointment reminder 38

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-02-10T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1037
- **deliveryInstantISO**: 2025-02-10T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 38 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 43

- **hthId**: CONV-138
- **subject**: Appointment reminder 39

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-02-03T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1038
- **deliveryInstantISO**: 2025-02-03T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 39 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 44

- **hthId**: CONV-139
- **subject**: Appointment reminder 40

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-01-27T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1039
- **deliveryInstantISO**: 2025-01-27T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 40 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 45

- **hthId**: CONV-140
- **subject**: Appointment reminder 41

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-01-20T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1040
- **deliveryInstantISO**: 2025-01-20T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 41 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 46

- **hthId**: CONV-141
- **subject**: Appointment reminder 42

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-01-13T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1041
- **deliveryInstantISO**: 2025-01-13T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 42 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 47

- **hthId**: CONV-142
- **subject**: Appointment reminder 43

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2025-01-06T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1042
- **deliveryInstantISO**: 2025-01-06T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 43 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 48

- **hthId**: CONV-143
- **subject**: Appointment reminder 44

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2024-12-30T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1043
- **deliveryInstantISO**: 2024-12-30T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 44 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 49

- **hthId**: CONV-144
- **subject**: Appointment reminder 45

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2024-12-23T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1044
- **deliveryInstantISO**: 2024-12-23T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 45 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 50

- **hthId**: CONV-145
- **subject**: Appointment reminder 46

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2024-12-16T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1045
- **deliveryInstantISO**: 2024-12-16T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 46 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 51

- **hthId**: CONV-146
- **subject**: Appointment reminder 47

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2024-12-09T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1046
- **deliveryInstantISO**: 2024-12-09T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 47 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### conversations 52

- **hthId**: CONV-147
- **subject**: Appointment reminder 48

#### audience (1)

| name |
| - |
| Springfield General Front Desk |
- **audienceNames**: Springfield General Front Desk
- **latestMessageInstantISO**: 2024-12-02T09:00:00Z

#### tags

- **Unread**: false
- **hasUnreadMessages**: false
- **hasUrgentMsgs**: false
- **hasMoreMessages**: false
- **previewText**: This is a reminder of your upcoming appointment...
- **hasAttachments**: false
- **hasTasks**: false
- **messageType**: (empty)

#### messages (1)

##### messages 1

- **wmgId**: MSG-1047
- **deliveryInstantISO**: 2024-12-02T09:00:00Z
- **senderName**: Springfield General Front Desk
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: This is a reminder of your upcoming appointment. Reminder 48 of 48. Please arrive fifteen minutes early.

###### author

- **empKey**: PROV-FRONTDESK
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

## localSummary

- **hasMoreConversations**: false
- **oldestLoadedInstantISO**: 2024-12-02T09:00:00Z

</details>

<details>
<summary><code>mode: concise</code> (6390 chars)</summary>

- **legacyXUnreadCount**: 0
- **truncated**: false

## conversations (52)

| hthId | subject | audienceNames | latestMessageInstantISO | hasUnreadMessages | hasUrgentMsgs | hasAttachments |
| - | - | - | - | - | - | - |
| CONV-001 | Weight Management Follow-up | Julius Hibbert, MD | 2026-01-11T09:00:00Z | false | false | false |
| CONV-002 | Discount Surgery Consultation | Nick Riviera, MD | 2025-12-16T08:05:00Z | false | false | true |
| CONV-004 | Question about my bill | Springfield General Patient Services | 2025-11-21T14:00:00Z | false | false | false |
| CONV-003 | Back pain after the bowling tournament | Julius Hibbert, MD | 2025-11-07T11:00:00Z | false | false | false |
| CONV-100 | Appointment reminder 1 | Springfield General Front Desk | 2025-10-27T09:00:00Z | false | false | false |
| CONV-101 | Appointment reminder 2 | Springfield General Front Desk | 2025-10-20T09:00:00Z | false | false | false |
| CONV-102 | Appointment reminder 3 | Springfield General Front Desk | 2025-10-13T09:00:00Z | false | false | false |
| CONV-103 | Appointment reminder 4 | Springfield General Front Desk | 2025-10-06T09:00:00Z | false | false | false |
| CONV-104 | Appointment reminder 5 | Springfield General Front Desk | 2025-09-29T09:00:00Z | false | false | false |
| CONV-105 | Appointment reminder 6 | Springfield General Front Desk | 2025-09-22T09:00:00Z | false | false | false |
| CONV-106 | Appointment reminder 7 | Springfield General Front Desk | 2025-09-15T09:00:00Z | false | false | false |
| CONV-107 | Appointment reminder 8 | Springfield General Front Desk | 2025-09-08T09:00:00Z | false | false | false |
| CONV-108 | Appointment reminder 9 | Springfield General Front Desk | 2025-09-01T09:00:00Z | false | false | false |
| CONV-109 | Appointment reminder 10 | Springfield General Front Desk | 2025-08-25T09:00:00Z | false | false | false |
| CONV-110 | Appointment reminder 11 | Springfield General Front Desk | 2025-08-18T09:00:00Z | false | false | false |
| CONV-111 | Appointment reminder 12 | Springfield General Front Desk | 2025-08-11T09:00:00Z | false | false | false |
| CONV-112 | Appointment reminder 13 | Springfield General Front Desk | 2025-08-04T09:00:00Z | false | false | false |
| CONV-113 | Appointment reminder 14 | Springfield General Front Desk | 2025-07-28T09:00:00Z | false | false | false |
| CONV-114 | Appointment reminder 15 | Springfield General Front Desk | 2025-07-21T09:00:00Z | false | false | false |
| CONV-115 | Appointment reminder 16 | Springfield General Front Desk | 2025-07-14T09:00:00Z | false | false | false |
| CONV-116 | Appointment reminder 17 | Springfield General Front Desk | 2025-07-07T09:00:00Z | false | false | false |
| CONV-117 | Appointment reminder 18 | Springfield General Front Desk | 2025-06-30T09:00:00Z | false | false | false |
| CONV-118 | Appointment reminder 19 | Springfield General Front Desk | 2025-06-23T09:00:00Z | false | false | false |
| CONV-119 | Appointment reminder 20 | Springfield General Front Desk | 2025-06-16T09:00:00Z | false | false | false |
| CONV-120 | Appointment reminder 21 | Springfield General Front Desk | 2025-06-09T09:00:00Z | false | false | false |
| CONV-121 | Appointment reminder 22 | Springfield General Front Desk | 2025-06-02T09:00:00Z | false | false | false |
| CONV-122 | Appointment reminder 23 | Springfield General Front Desk | 2025-05-26T09:00:00Z | false | false | false |
| CONV-123 | Appointment reminder 24 | Springfield General Front Desk | 2025-05-19T09:00:00Z | false | false | false |
| CONV-124 | Appointment reminder 25 | Springfield General Front Desk | 2025-05-12T09:00:00Z | false | false | false |
| CONV-125 | Appointment reminder 26 | Springfield General Front Desk | 2025-05-05T09:00:00Z | false | false | false |
| CONV-126 | Appointment reminder 27 | Springfield General Front Desk | 2025-04-28T09:00:00Z | false | false | false |
| CONV-127 | Appointment reminder 28 | Springfield General Front Desk | 2025-04-21T09:00:00Z | false | false | false |
| CONV-128 | Appointment reminder 29 | Springfield General Front Desk | 2025-04-14T09:00:00Z | false | false | false |
| CONV-129 | Appointment reminder 30 | Springfield General Front Desk | 2025-04-07T09:00:00Z | false | false | false |
| CONV-130 | Appointment reminder 31 | Springfield General Front Desk | 2025-03-31T09:00:00Z | false | false | false |
| CONV-131 | Appointment reminder 32 | Springfield General Front Desk | 2025-03-24T09:00:00Z | false | false | false |
| CONV-132 | Appointment reminder 33 | Springfield General Front Desk | 2025-03-17T09:00:00Z | false | false | false |
| CONV-133 | Appointment reminder 34 | Springfield General Front Desk | 2025-03-10T09:00:00Z | false | false | false |
| CONV-134 | Appointment reminder 35 | Springfield General Front Desk | 2025-03-03T09:00:00Z | false | false | false |
| CONV-135 | Appointment reminder 36 | Springfield General Front Desk | 2025-02-24T09:00:00Z | false | false | false |
| CONV-136 | Appointment reminder 37 | Springfield General Front Desk | 2025-02-17T09:00:00Z | false | false | false |
| CONV-137 | Appointment reminder 38 | Springfield General Front Desk | 2025-02-10T09:00:00Z | false | false | false |
| CONV-138 | Appointment reminder 39 | Springfield General Front Desk | 2025-02-03T09:00:00Z | false | false | false |
| CONV-139 | Appointment reminder 40 | Springfield General Front Desk | 2025-01-27T09:00:00Z | false | false | false |
| CONV-140 | Appointment reminder 41 | Springfield General Front Desk | 2025-01-20T09:00:00Z | false | false | false |
| CONV-141 | Appointment reminder 42 | Springfield General Front Desk | 2025-01-13T09:00:00Z | false | false | false |
| CONV-142 | Appointment reminder 43 | Springfield General Front Desk | 2025-01-06T09:00:00Z | false | false | false |
| CONV-143 | Appointment reminder 44 | Springfield General Front Desk | 2024-12-30T09:00:00Z | false | false | false |
| CONV-144 | Appointment reminder 45 | Springfield General Front Desk | 2024-12-23T09:00:00Z | false | false | false |
| CONV-145 | Appointment reminder 46 | Springfield General Front Desk | 2024-12-16T09:00:00Z | false | false | false |
| CONV-146 | Appointment reminder 47 | Springfield General Front Desk | 2024-12-09T09:00:00Z | false | false | false |
| CONV-147 | Appointment reminder 48 | Springfield General Front Desk | 2024-12-02T09:00:00Z | false | false | false |

</details>

<details>
<summary><code>mode: json</code> (45421 chars)</summary>

```json
{
  "legacyXUnreadCount": 0,
  "truncated": false,
  "conversations": [
    {
      "hthId": "CONV-001",
      "subject": "Weight Management Follow-up",
      "audience": [
        {
          "name": "Julius Hibbert, MD"
        }
      ],
      "audienceNames": [
        "Julius Hibbert, MD"
      ],
      "latestMessageInstantISO": "2026-01-11T09:00:00Z",
      "tags": {
        "Unread": false
      },
      "hasUnreadMessages": false,
      "hasUrgentMsgs": false,
      "hasMoreMessages": false,
      "previewText": "Homer, we discussed your weight loss goals...",
      "hasAttachments": false,
      "hasTasks": false,
      "messageType": "",
      "messages": [
        {
          "wmgId": "MSG-001",
          "deliveryInstantISO": "2026-01-10T14:30:00Z",
          "senderName": "Julius Hibbert, MD",
          "isFromPatient": false,
          "isUnread": false,
          "bodyText": "Homer, as we discussed during your visit, I strongly recommend reducing your donut intake to no more than 3 per day.\n\nYour cholesterol levels are concerning.",
          "author": {
            "empKey": "PROV-HIBBERT",
            "wprKey": null
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        },
        {
          "wmgId": "MSG-002",
          "deliveryInstantISO": "2026-01-10T15:45:00Z",
          "senderName": "Homer Simpson",
          "isFromPatient": true,
          "isUnread": false,
          "bodyText": "But doc, donuts are a food group! Can't I just take more pills instead?",
          "author": {
            "empKey": "",
            "wprKey": "WPR-HOMER"
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        },
        {
          "wmgId": "MSG-003",
          "deliveryInstantISO": "2026-01-11T09:00:00Z",
          "senderName": "Julius Hibbert, MD",
          "isFromPatient": false,
          "isUnread": false,
          "bodyText": "No Homer, that's not how it works. Let's schedule a nutritionist appointment. I'm also referring you to a weight management program.",
          "author": {
            "empKey": "PROV-HIBBERT",
            "wprKey": null
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        }
      ]
    },
    {
      "hthId": "CONV-002",
      "subject": "Discount Surgery Consultation",
      "audience": [
        {
          "name": "Nick Riviera, MD"
        }
      ],
      "audienceNames": [
        "Nick Riviera, MD"
      ],
      "latestMessageInstantISO": "2025-12-16T08:05:00Z",
      "tags": {
        "Unread": false
      },
      "hasUnreadMessages": false,
      "hasUrgentMsgs": false,
      "hasMoreMessages": false,
      "previewText": "Hi-Everybody! I have great news about...",
      "hasAttachments": true,
      "hasTasks": false,
      "messageType": "",
      "messages": [
        {
          "wmgId": "MSG-004",
          "deliveryInstantISO": "2025-12-15T10:00:00Z",
          "senderName": "Nick Riviera, MD",
          "isFromPatient": false,
          "isUnread": false,
          "bodyText": "Hi-Everybody! I have great news about a new discount liposuction & lap-band procedure. Only $29.95! Results may vary.",
          "author": {
            "empKey": "PROV-NICK",
            "wprKey": null
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        },
        {
          "wmgId": "MSG-005",
          "deliveryInstantISO": "2025-12-15T11:30:00Z",
          "senderName": "Homer Simpson",
          "isFromPatient": true,
          "isUnread": false,
          "bodyText": "Woohoo! Sign me up, Dr. Nick! That's cheaper than a month of donuts!",
          "author": {
            "empKey": "",
            "wprKey": "WPR-HOMER"
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        },
        {
          "wmgId": "MSG-006",
          "deliveryInstantISO": "2025-12-16T08:05:00Z",
          "senderName": "Homer Simpson",
          "isFromPatient": true,
          "isUnread": false,
          "bodyText": "Attached my insurance card and the coverage letter, as requested.",
          "author": {
            "empKey": "",
            "wprKey": "WPR-HOMER"
          },
          "attachments": [
            {
              "name": "proof of coverage.pdf",
              "fileExtension": "PDF",
              "dcsId": "WP-DCS-COVERAGE",
              "type": 2
            },
            {
              "name": "insurance card.png",
              "fileExtension": "PNG",
              "dcsId": "WP-DCS-CARD",
              "type": 2
            }
          ],
          "tasks": [],
          "suggestedActions": []
        }
      ]
    },
    {
      "hthId": "CONV-004",
      "subject": "Question about my bill",
      "audience": [
        {
          "name": "Springfield General Patient Services"
        }
      ],
      "audienceNames": [
        "Springfield General Patient Services"
      ],
      "latestMessageInstantISO": "2025-11-21T14:00:00Z",
      "tags": {
        "Unread": false
      },
      "hasUnreadMessages": false,
      "hasUrgentMsgs": false,
      "hasMoreMessages": false,
      "previewText": "Thank you for contacting Patient Services...",
      "hasAttachments": false,
      "hasTasks": false,
      "messageType": "14",
      "messages": [
        {
          "wmgId": "MSG-020",
          "deliveryInstantISO": "2025-11-20T10:00:00Z",
          "senderName": "Homer Simpson",
          "isFromPatient": true,
          "isUnread": false,
          "bodyText": "Why was I charged twice for the same visit?",
          "author": {
            "empKey": "",
            "wprKey": "WPR-HOMER"
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        },
        {
          "wmgId": "MSG-021",
          "deliveryInstantISO": "2025-11-21T14:00:00Z",
          "senderName": "Springfield General Patient Services",
          "isFromPatient": false,
          "isUnread": false,
          "bodyText": "Thank you for contacting Patient Services. The duplicate charge has been removed from your account.",
          "author": {
            "empKey": "PROV-CUSTSVC",
            "wprKey": null
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        }
      ]
    },
    {
      "hthId": "CONV-003",
      "subject": "Back pain after the bowling tournament",
      "audience": [
        {
          "name": "Julius Hibbert, MD"
        }
      ],
      "audienceNames": [
        "Julius Hibbert, MD"
      ],
      "latestMessageInstantISO": "2025-11-07T11:00:00Z",
      "tags": {
        "Unread": false
      },
      "hasUnreadMessages": false,
      "hasUrgentMsgs": false,
      "hasMoreMessages": true,
      "previewText": "Following up on the imaging we ordered...",
      "hasAttachments": false,
      "hasTasks": false,
      "messageType": "",
      "messages": [
        {
          "wmgId": "MSG-013",
          "deliveryInstantISO": "2025-11-02T16:20:00Z",
          "senderName": "Julius Hibbert, MD",
          "isFromPatient": false,
          "isUnread": false,
          "bodyText": "Let's get imaging. I have placed the order; the department will reach out to schedule.",
          "author": {
            "empKey": "PROV-HIBBERT",
            "wprKey": null
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        },
        {
          "wmgId": "MSG-014",
          "deliveryInstantISO": "2025-11-03T09:05:00Z",
          "senderName": "Springfield Spine Clinic",
          "isFromPatient": false,
          "isUnread": false,
          "bodyText": "We have openings Thursday morning and Friday afternoon. Which works better?",
          "author": {
            "empKey": "PROV-MONROE",
            "wprKey": null
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        },
        {
          "wmgId": "MSG-015",
          "deliveryInstantISO": "2025-11-03T09:40:00Z",
          "senderName": "Homer Simpson",
          "isFromPatient": true,
          "isUnread": false,
          "bodyText": "Friday afternoon. Thursday is donut day at the plant.",
          "author": {
            "empKey": "",
            "wprKey": "WPR-HOMER"
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        },
        {
          "wmgId": "MSG-016",
          "deliveryInstantISO": "2025-11-03T10:12:00Z",
          "senderName": "Springfield Spine Clinic",
          "isFromPatient": false,
          "isUnread": false,
          "bodyText": "Booked for Friday at 2:00 PM. Please arrive fifteen minutes early.",
          "author": {
            "empKey": "PROV-MONROE",
            "wprKey": null
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        },
        {
          "wmgId": "MSG-017",
          "deliveryInstantISO": "2025-11-07T11:00:00Z",
          "senderName": "Julius Hibbert, MD",
          "isFromPatient": false,
          "isUnread": false,
          "bodyText": "Imaging looks reassuring. Keep moving gently and follow up if the pain worsens.",
          "author": {
            "empKey": "PROV-HIBBERT",
            "wprKey": null
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        }
      ]
    },
    {
      "hthId": "CONV-100",
      "subject": "Appointment reminder 1",
      "audience": [
        {
          "name": "Springfield General Front Desk"
        }
      ],
      "audienceNames": [
        "Springfield General Front Desk"
      ],
      "latestMessageInstantISO": "2025-10-27T09:00:00Z",
      "tags": {
        "Unread": false
      },
      "hasUnreadMessages": false,
      "hasUrgentMsgs": false,
      "hasMoreMessages": false,
      "previewText": "This is a reminder of your upcoming appointment...",
      "hasAttachments": false,
      "hasTasks": false,
      "messageType": "",
      "messages": [
        {
          "wmgId": "MSG-1000",
          "deliveryInstantISO": "2025-10-27T09:00:00Z",
          "senderName": "Springfield General Front Desk",
          "isFromPatient": false,
          "isUnread": false,
          "bodyText": "This is a reminder of your upcoming appointment. Reminder 1 of 48. Please arrive fifteen minutes early.",
          "author": {
            "empKey": "PROV-FRONTDESK",
            "wprKey": null
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        }
      ]
    },
    {
      "hthId": "CONV-101",
      "subject": "Appointment reminder 2",
      "audience": [
        {
          "name": "Springfield General Front Desk"
        }
      ],
      "audienceNames": [
        "Springfield General Front Desk"
      ],
      "latestMessageInstantISO": "2025-10-20T09:00:00Z",
      "tags": {
        "Unread": false
      },
      "hasUnreadMessages": false,
      "hasUrgentMsgs": false,
      "hasMoreMessages": false,
      "previewText": "This is a reminder of your upcoming appointment...",
      "hasAttachments": false,
      "hasTasks": false,
      "messageType": "",
      "messages": [
        {
          "wmgId": "MSG-1001",
          "deliveryInstantISO": "2025-10-20T09:00:00Z",
          "senderName": "Springfield General Front Desk",
          "isFromPatient": false,
          "isUnread": false,
          "bodyText": "This is a reminder of your upcoming appointment. Reminder 2 of 48. Please arrive fifteen minutes early.",
          "author": {
            "empKey": "PROV-FRONTDESK",
            "wprKey": null
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        }
      ]
    },
    {
      "hthId": "CONV-102",
      "subject": "
… (truncated; 54792 more characters)
```

</details>

---

### `get_message_thread`

Every message in one conversation: text, date, sender, and for each attachment its name and dcsId. An attachment's content is a separate call — get_message_attachment with that dcsId.

Arguments: ```json
{"conversation_id":"CONV-001"}
```

<details>
<summary><code>mode: raw</code> (3828 chars)</summary>

```json
{
  "contexts": [],
  "lastViewedByStaffMsgId": "",
  "lastViewedByStaffInstantISO": "",
  "numUnread": 0,
  "replyUrl": "",
  "replyFlags": {
    "canReply": true,
    "cannotReplyReason": 0
  },
  "totalMessages": 3,
  "users": {
    "PROV-HIBBERT": {
      "empId": "",
      "name": "Julius Hibbert, MD",
      "outOfContactEndDate": "",
      "outOfContactContext": 0,
      "outOfContactContextString": "",
      "photoUrl": "",
      "providerId": "",
      "organizationId": ""
    },
    "PROV-NICK": {
      "empId": "",
      "name": "Nick Riviera, MD",
      "outOfContactEndDate": "",
      "outOfContactContext": 0,
      "outOfContactContextString": "",
      "photoUrl": "",
      "providerId": "",
      "organizationId": ""
    },
    "PROV-MONROE": {
      "empId": "",
      "name": "Marvin Monroe, MD",
      "outOfContactEndDate": "",
      "outOfContactContext": 0,
      "outOfContactContextString": "",
      "photoUrl": "",
      "providerId": "",
      "organizationId": ""
    },
    "PROV-FRONTDESK": {
      "empId": "",
      "name": "Springfield General Front Desk",
      "outOfContactEndDate": "",
      "outOfContactContext": 0,
      "outOfContactContextString": "",
      "photoUrl": "",
      "providerId": "",
      "organizationId": ""
    },
    "PROV-CUSTSVC": {
      "empId": "",
      "name": "Springfield General Patient Services",
      "outOfContactEndDate": "",
      "outOfContactContext": 0,
      "outOfContactContextString": "",
      "photoUrl": "",
      "providerId": "",
      "organizationId": ""
    }
  },
  "viewers": {
    "WPR-HOMER": {
      "wprId": "",
      "name": "Homer Simpson",
      "isSelf": true,
      "isShown": false,
      "isSelected": false,
      "organizationId": ""
    }
  },
  "hasPreviouslyViewed": false,
  "subject": "Weight Management Follow-up",
  "tags": {
    "Messages": false
  },
  "previewText": "Homer, we discussed your weight loss goals...",
  "hasAttachments": false,
  "hasTasks": false,
  "hasUrgentMsgs": false,
  "legacyMessageDetailsUrl": "",
  "audience": [
    {
      "empId": "",
      "hipId": "",
      "name": "Julius Hibbert, MD",
      "providerId": ""
    }
  ],
  "hasLoadAllUsers": false,
  "allowBulkActions": false,
  "hthId": "CONV-001",
  "messages": [
    {
      "wmgId": "MSG-001",
      "isUnread": false,
      "deliveryInstantISO": "2026-01-10T14:30:00Z",
      "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">Homer, as we discussed during your visit, I strongly recommend reducing your donut intake to no more than 3 per day.</span></div>\r\n<div data-paragraph=\"2\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">&nbsp;</span></div>\r\n<div data-paragraph=\"3\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">Your cholesterol levels are concerning.</span></div></div>",
      "author": {
        "displayName": "",
        "empKey": "PROV-HIBBERT"
      },
      "attachments": [],
      "tasks": [],
      "suggestedActions": []
    },
    {
      "wmgId": "MSG-002",
      "isUnread": false,
      "deliveryInstantISO": "2026-01-10T15:45:00Z",
      "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">But doc, donuts are a food group! Can't I just take more pills instead?</span></div></div>",
      "author": {
        "displayName": "",
        "empKey": "",
        "wprKey": "WPR-HOMER"
      },
      "attachments": [],
      "tasks": [],
      "suggestedActions": []
    },
    {
      "wmgId": "MSG-003",
      "isUnread": false,
      "deliveryInstantISO": "2026-01-11T09:00:00Z",
      "body": "<div class=\"fmtConv\" style=\"line-height: normal; font-family: Arial; widows: 1; orphans: 1;\"><div data-paragraph=\"1\"><span style=\"font-size: 1.083333rem; font-family: Arial, monospace; color: #000000;\" lang=\"en\">No Homer, that's not how it works. Let's schedule a nutritionist appointment. I'm also referring you to a weight management program.</span></div></div>",
      "author": {
        "displayName": "",
        "empKey": "PROV-HIBBERT"
      },
      "attachments": [],
      "tasks": [],
      "suggestedActions": []
    }
  ],
  "hasMoreMessages": false,
  "messageType": "",
  "userKeys": [
    "PROV-HIBBERT"
  ],
  "userOverrideNames": {},
  "maskedUserNames": [],
  "showOtherViewersOption": false,
  "viewerKeys": [
    "WPR-HOMER"
  ],
  "organizationId": ""
}
```

</details>

<details>
<summary><code>mode: standard</code> (1807 chars)</summary>

- **hthId**: CONV-001
- **subject**: Weight Management Follow-up

## audience (1)

| name |
| - |
| Julius Hibbert, MD |
- **totalMessages**: 3
- **numUnread**: 0
- **truncated**: false

## messages (3)

### messages 1

- **wmgId**: MSG-001
- **deliveryInstantISO**: 2026-01-10T14:30:00Z
- **senderName**: Julius Hibbert, MD
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**:

Homer, as we discussed during your visit, I strongly recommend reducing your donut intake to no more than 3 per day.  
  
Your cholesterol levels are concerning.

#### author

- **empKey**: PROV-HIBBERT
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### messages 2

- **wmgId**: MSG-002
- **deliveryInstantISO**: 2026-01-10T15:45:00Z
- **senderName**: Homer Simpson
- **isFromPatient**: true
- **isUnread**: false
- **bodyText**: But doc, donuts are a food group! Can't I just take more pills instead?

#### author

- **empKey**: (empty)
- **wprKey**: WPR-HOMER
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

### messages 3

- **wmgId**: MSG-003
- **deliveryInstantISO**: 2026-01-11T09:00:00Z
- **senderName**: Julius Hibbert, MD
- **isFromPatient**: false
- **isUnread**: false
- **bodyText**: No Homer, that's not how it works. Let's schedule a nutritionist appointment. I'm also referring you to a weight management program.

#### author

- **empKey**: PROV-HIBBERT
- **wprKey**: (none)
- **attachments**: (none)
- **tasks**: (none)
- **suggestedActions**: (none)

## replyFlags

- **canReply**: true
- **cannotReplyReason**: 0
- **hasPreviouslyViewed**: false
- **hasAttachments**: false
- **hasUrgentMsgs**: false
- **hasTasks**: false
- **messageType**: (empty)
- **previewText**: Homer, we discussed your weight loss goals...

</details>

<details>
<summary><code>mode: concise</code> (1140 chars)</summary>

- **hthId**: CONV-001
- **subject**: Weight Management Follow-up

## audience (1)

| name |
| - |
| Julius Hibbert, MD |
- **totalMessages**: 3
- **numUnread**: 0
- **truncated**: false

## replyFlags

- **canReply**: true
- **cannotReplyReason**: 0

## messages (3)

### messages 1

- **deliveryInstantISO**: 2026-01-10T14:30:00Z
- **senderName**: Julius Hibbert, MD
- **isFromPatient**: false
- **bodyText**:

Homer, as we discussed during your visit, I strongly recommend reducing your donut intake to no more than 3 per day.  
  
Your cholesterol levels are concerning.

- **attachments**: (none)

### messages 2

- **deliveryInstantISO**: 2026-01-10T15:45:00Z
- **senderName**: Homer Simpson
- **isFromPatient**: true
- **bodyText**: But doc, donuts are a food group! Can't I just take more pills instead?
- **attachments**: (none)

### messages 3

- **deliveryInstantISO**: 2026-01-11T09:00:00Z
- **senderName**: Julius Hibbert, MD
- **isFromPatient**: false
- **bodyText**: No Homer, that's not how it works. Let's schedule a nutritionist appointment. I'm also referring you to a weight management program.
- **attachments**: (none)

</details>

<details>
<summary><code>mode: json</code> (1489 chars)</summary>

```json
{
  "hthId": "CONV-001",
  "subject": "Weight Management Follow-up",
  "audience": [
    {
      "name": "Julius Hibbert, MD"
    }
  ],
  "totalMessages": 3,
  "numUnread": 0,
  "truncated": false,
  "messages": [
    {
      "wmgId": "MSG-001",
      "deliveryInstantISO": "2026-01-10T14:30:00Z",
      "senderName": "Julius Hibbert, MD",
      "isFromPatient": false,
      "isUnread": false,
      "bodyText": "Homer, as we discussed during your visit, I strongly recommend reducing your donut intake to no more than 3 per day.\n\nYour cholesterol levels are concerning.",
      "author": {
        "empKey": "PROV-HIBBERT",
        "wprKey": null
      },
      "attachments": [],
      "tasks": [],
      "suggestedActions": []
    },
    {
      "wmgId": "MSG-002",
      "deliveryInstantISO": "2026-01-10T15:45:00Z",
      "senderName": "Homer Simpson",
      "isFromPatient": true,
      "isUnread": false,
      "bodyText": "But doc, donuts are a food group! Can't I just take more pills instead?",
      "author": {
        "empKey": "",
        "wprKey": "WPR-HOMER"
      },
      "attachments": [],
      "tasks": [],
      "suggestedActions": []
    },
    {
      "wmgId": "MSG-003",
      "deliveryInstantISO": "2026-01-11T09:00:00Z",
      "senderName": "Julius Hibbert, MD",
      "isFromPatient": false,
      "isUnread": false,
      "bodyText": "No Homer, that's not how it works. Let's schedule a nutritionist appointment. I'm also referring you to a weight management program.",
      "author": {
        "empKey": "PROV-HIBBERT",
        "wprKey": null
      },
      "attachments": [],
      "tasks": [],
      "suggestedActions": []
    }
  ],
  "replyFlags": {
    "canReply": true,
    "cannotReplyReason": 0
  },
  "hasPreviouslyViewed": false,
  "hasAttachments": false,
  "hasUrgentMsgs": false,
  "hasTasks": false,
  "messageType": "",
  "previewText": "Homer, we discussed your weight loss goals..."
}
```

</details>

---

### `get_message_recipients`

Providers and departments that can receive a new message.

<details>
<summary><code>mode: raw</code> (983 chars)</summary>

```json
[
  {
    "recipientType": 1,
    "pcpTypeDisplayName": "",
    "displayName": "Julius Hibbert, MD",
    "specialty": "Internal Medicine",
    "userId": "PROV-HIBBERT",
    "departmentId": "DEP-001",
    "poolId": "POOL-001",
    "oocContext": 0,
    "photoUrl": "",
    "providerId": "PROV-HIBBERT",
    "organizationId": ""
  },
  {
    "recipientType": 1,
    "pcpTypeDisplayName": "",
    "displayName": "Nick Riviera, MD",
    "specialty": "General Surgery",
    "userId": "PROV-NICK",
    "departmentId": "DEP-002",
    "poolId": "POOL-002",
    "oocContext": 0,
    "photoUrl": "",
    "providerId": "PROV-NICK",
    "organizationId": ""
  },
  {
    "recipientType": 6,
    "pcpTypeDisplayName": "",
    "displayName": "Billing Department",
    "specialty": "Billing",
    "userId": "POOL-BILLING",
    "departmentId": "DEP-BILLING",
    "poolId": "POOL-BILLING",
    "oocContext": 0,
    "photoUrl": "",
    "providerId": "",
    "organizationId": ""
  },
  {
    "recipientType": 6,
    "pcpTypeDisplayName": "",
    "displayName": "Customer Service",
    "specialty": "Customer Service",
    "userId": "POOL-CS",
    "departmentId": "DEP-CS",
    "poolId": "POOL-CS",
    "oocContext": 0,
    "photoUrl": "",
    "providerId": "",
    "organizationId": ""
  }
]
```

</details>

<details>
<summary><code>mode: standard</code> (597 chars)</summary>

## recipients (4)

| displayName | specialty | pcpTypeDisplayName | recipientType | oocContext | userId | departmentId | poolId | providerId |
| - | - | - | - | - | - | - | - | - |
| Julius Hibbert, MD | Internal Medicine | (empty) | 1 | 0 | PROV-HIBBERT | DEP-001 | POOL-001 | PROV-HIBBERT |
| Nick Riviera, MD | General Surgery | (empty) | 1 | 0 | PROV-NICK | DEP-002 | POOL-002 | PROV-NICK |
| Billing Department | Billing | (empty) | 6 | 0 | POOL-BILLING | DEP-BILLING | POOL-BILLING | (empty) |
| Customer Service | Customer Service | (empty) | 6 | 0 | POOL-CS | DEP-CS | POOL-CS | (empty) |

</details>

<details>
<summary><code>mode: concise</code> (277 chars)</summary>

## recipients (4)

| displayName | specialty | pcpTypeDisplayName |
| - | - | - |
| Julius Hibbert, MD | Internal Medicine | (empty) |
| Nick Riviera, MD | General Surgery | (empty) |
| Billing Department | Billing | (empty) |
| Customer Service | Customer Service | (empty) |

</details>

<details>
<summary><code>mode: json</code> (862 chars)</summary>

```json
{
  "recipients": [
    {
      "displayName": "Julius Hibbert, MD",
      "specialty": "Internal Medicine",
      "pcpTypeDisplayName": "",
      "recipientType": 1,
      "oocContext": 0,
      "userId": "PROV-HIBBERT",
      "departmentId": "DEP-001",
      "poolId": "POOL-001",
      "providerId": "PROV-HIBBERT"
    },
    {
      "displayName": "Nick Riviera, MD",
      "specialty": "General Surgery",
      "pcpTypeDisplayName": "",
      "recipientType": 1,
      "oocContext": 0,
      "userId": "PROV-NICK",
      "departmentId": "DEP-002",
      "poolId": "POOL-002",
      "providerId": "PROV-NICK"
    },
    {
      "displayName": "Billing Department",
      "specialty": "Billing",
      "pcpTypeDisplayName": "",
      "recipientType": 6,
      "oocContext": 0,
      "userId": "POOL-BILLING",
      "departmentId": "DEP-BILLING",
      "poolId": "POOL-BILLING",
      "providerId": ""
    },
    {
      "displayName": "Customer Service",
      "specialty": "Customer Service",
      "pcpTypeDisplayName": "",
      "recipientType": 6,
      "oocContext": 0,
      "userId": "POOL-CS",
      "departmentId": "DEP-CS",
      "poolId": "POOL-CS",
      "providerId": ""
    }
  ]
}
```

</details>

---

### `get_message_topics`

Topics/categories a new message can be filed under.

<details>
<summary><code>mode: raw</code> (259 chars)</summary>

```json
{
  "topicList": [
    {
      "displayName": "Medical Question",
      "value": "TOPIC-001"
    },
    {
      "displayName": "Medication Refill",
      "value": "TOPIC-002"
    },
    {
      "displayName": "Appointment Request",
      "value": "TOPIC-003"
    },
    {
      "displayName": "Billing Question",
      "value": "TOPIC-004"
    }
  ],
  "organizationId": ""
}
```

</details>

<details>
<summary><code>mode: standard</code> (188 chars)</summary>

## topicList (4)

| displayName | value |
| - | - |
| Medical Question | TOPIC-001 |
| Medication Refill | TOPIC-002 |
| Appointment Request | TOPIC-003 |
| Billing Question | TOPIC-004 |

</details>

<details>
<summary><code>mode: concise</code> (188 chars)</summary>

## topicList (4)

| displayName | value |
| - | - |
| Medical Question | TOPIC-001 |
| Medication Refill | TOPIC-002 |
| Appointment Request | TOPIC-003 |
| Billing Question | TOPIC-004 |

</details>

<details>
<summary><code>mode: json</code> (239 chars)</summary>

```json
{
  "topicList": [
    {
      "displayName": "Medical Question",
      "value": "TOPIC-001"
    },
    {
      "displayName": "Medication Refill",
      "value": "TOPIC-002"
    },
    {
      "displayName": "Appointment Request",
      "value": "TOPIC-003"
    },
    {
      "displayName": "Billing Question",
      "value": "TOPIC-004"
    }
  ]
}
```

</details>

---

### `get_billing`

Billing history and account balances.

<details>
<summary><code>mode: raw</code> (82720 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/Billing/Details?ID=WP-BILLING-001&Context=WP-BILLING-CTX-001",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n  <title>MyChart - Billing Details</title>\n  <style>\n* { margin: 0; padding: 0; box-sizing: border-box; }\nbody { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, sans-serif; background: #f0f2f5; color: #1a1a2e; }\na { color: #1a6fa5; text-decoration: none; }\na:hover { text-decoration: underline; }\n\n/* Header */\n.mc-header { background: #1a5276; color: #fff; height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; position: fixed; top: 0; left: 0; right: 0; z-index: 100; }\n.mc-header .logo { font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }\n.mc-header .logo span { color: #5dade2; }\n.mc-header .user-info { display: flex; align-items: center; gap: 16px; font-size: 14px; }\n.mc-header .user-info a { color: #aed6f1; }\n.mc-header .user-info a:hover { color: #fff; }\n\n/* Layout */\n.mc-layout { display: flex; margin-top: 56px; min-height: calc(100vh - 56px); }\n\n/* Sidebar */\n.mc-sidebar { width: 240px; background: #fff; border-right: 1px solid #dde; padding: 16px 0; position: fixed; top: 56px; bottom: 0; overflow-y: auto; }\n.mc-sidebar .nav-group { margin-bottom: 8px; }\n.mc-sidebar .nav-group-title { font-size: 11px; font-weight: 600; text-transform: uppercase; color: #888; padding: 8px 20px 4px; letter-spacing: 0.5px; }\n.mc-sidebar a { display: flex; align-items: center; gap: 10px; padding: 8px 20px; font-size: 14px; color: #333; transition: background 0.15s; }\n.mc-sidebar a:hover { background: #e8f4fd; text-decoration: none; }\n.mc-sidebar a.active { background: #d4eaf7; color: #1a5276; font-weight: 600; border-right: 3px solid #1a5276; }\n.mc-sidebar .nav-icon { width: 18px; text-align: center; font-size: 15px; }\n\n/* Main content */\n.mc-main { margin-left: 240px; flex: 1; padding: 24px 32px; min-width: 0; }\n.mc-main h1 { font-size: 24px; font-weight: 600; margin-bottom: 20px; color: #1a1a2e; }\n.mc-main h2 { font-size: 18px; font-weight: 600; margin: 20px 0 12px; color: #333; }\n\n/* Cards */\n.card { background: #fff; border-radius: 8px; border: 1px solid #e0e0e0; padding: 16px 20px; margin-bottom: 12px; }\n.card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.06); }\n.card h3 { font-size: 16px; font-weight: 600; margin-bottom: 6px; }\n.card .meta { font-size: 13px; color: #666; margin-top: 4px; }\n.card .detail { font-size: 14px; color: #444; margin-top: 4px; }\n\n/* Grid cards */\n.card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; margin-bottom: 20px; }\n.card-grid .card { margin-bottom: 0; }\n\n/* Dashboard cards */\n.dash-card { background: #fff; border-radius: 8px; border: 1px solid #e0e0e0; padding: 20px; text-align: center; }\n.dash-card .dash-icon { font-size: 32px; margin-bottom: 8px; }\n.dash-card .dash-value { font-size: 24px; font-weight: 700; color: #1a5276; }\n.dash-card .dash-label { font-size: 13px; color: #666; margin-top: 4px; }\n\n/* Badges */\n.badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 600; }\n.badge-red { background: #fde8e8; color: #c0392b; }\n.badge-yellow { background: #fef9e7; color: #b7950b; }\n.badge-green { background: #e8f8f5; color: #1e8449; }\n.badge-blue { background: #d4eaf7; color: #1a5276; }\n.badge-gray { background: #eee; color: #666; }\n\n/* Tables */\ntable { width: 100%; border-collapse: collapse; background: #fff; border-radius: 8px; overflow: hidden; border: 1px solid #e0e0e0; margin-bottom: 16px; }\nth { background: #f7f8fa; text-align: left; padding: 10px 16px; font-size: 13px; font-weight: 600; color: #555; border-bottom: 2px solid #e0e0e0; }\ntd { padding: 10px 16px; font-size: 14px; border-bottom: 1px solid #f0f0f0; }\ntr:last-child td { border-bottom: none; }\ntr:hover td { background: #fafbfc; }\n.abnormal { color: #c0392b; font-weight: 600; }\n\n/* Messages */\n.msg-list { display: flex; flex-direction: column; gap: 2px; }\n.msg-item { background: #fff; border: 1px solid #e0e0e0; border-radius: 8px; padding: 14px 20px; cursor: pointer; transition: background 0.15s; }\n.msg-item:hover { background: #f0f7fd; }\n.msg-item.unread { border-left: 4px solid #1a5276; }\n.msg-subject { font-weight: 600; font-size: 15px; }\n.msg-preview { font-size: 13px; color: #666; margin-top: 2px; }\n.msg-meta { font-size: 12px; color: #999; margin-top: 4px; }\n.msg-thread { background: #fff; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin-top: 16px; display: none; }\n.msg-thread.visible { display: block; }\n.msg-bubble { padding: 12px 16px; border-radius: 12px; margin-bottom: 8px; max-width: 80%; }\n.msg-bubble.provider { background: #f0f2f5; align-self: flex-start; }\n.msg-bubble.patient { background: #d4eaf7; align-self: flex-end; margin-left: auto; }\n.msg-bubble .author { font-weight: 600; font-size: 13px; margin-bottom: 4px; }\n.msg-bubble .time { font-size: 11px; color: #888; margin-top: 4px; }\n.msg-bubble .body { font-size: 14px; line-height: 1.5; }\n\n/* Tabs */\n.tabs { display: flex; gap: 0; border-bottom: 2px solid #e0e0e0; margin-bottom: 20px; }\n.tab { padding: 10px 20px; font-size: 14px; font-weight: 500; color: #666; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -2px; transition: all 0.15s; }\n.tab:hover { color: #1a5276; }\n.tab.active { color: #1a5276; font-weight: 600; border-bottom-color: #1a5276; }\n\n/* Loading */\n.loading { text-align: center; padding: 40px; color: #888; }\n\n/* Print header (scraper compat) */\n.proxy-switcher { position: relative; }\n.proxy-switcher > summary { list-style: none; cursor: pointer; display: flex; align-items: center; gap: 8px; background: #12405e; border: 1px solid #2e6f9c; color: #fff; padding: 6px 12px; border-radius: 999px; font-size: 14px; }\n.proxy-switcher > summary::-webkit-details-marker { display: none; }\n.proxy-switcher > summary:hover { background: #17527a; }\n.proxy-switcher > summary .proxy-switcher-label { color: #aed6f1; font-size: 12px; text-transform: uppercase; letter-spacing: 0.4px; }\n.proxy-switcher > summary .proxy-switcher-caret { color: #aed6f1; font-size: 11px; }\n.proxy-switcher .proxySelectorDropDown { position: absolute; right: 0; top: calc(100% + 8px); background: #fff; border: 1px solid #dde; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.18); min-width: 260px; padding: 6px; z-index: 200; }\n.proxy-switcher .proxySubjectLink { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border-radius: 6px; color: #1a1a2e; text-decoration: none; }\n.proxy-switcher .proxySubjectLink:hover { background: #eef4f9; text-decoration: none; }\n.proxy-switcher .proxySubjectLink.currentContext { background: #e8f4fb; font-weight: 600; }\n.proxy-switcher .proxySubjectLink.currentContext::after { content: 'Viewing'; font-size: 11px; color: #1a6fa5; font-weight: 600; }\n.proxy-switcher .proxy-switcher-heading { padding: 8px 12px 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.4px; color: #888; }\n.printheader { font-size: 13px; color: #666; padding: 8px 0; margin-bottom: 16px; border-bottom: 1px solid #e0e0e0; }\n\n/* Letter detail */\n.letter-body { background: #fff; border: 1px solid #e0e0e0; border-radius: 8px; padding: 24px; line-height: 1.6; }\n.letter-body h2 { margin: 0 0 12px; }\n.letter-body p { margin: 8px 0; }\n\n/* Vitals chart placeholder */\n.vital-chart { display: flex; align-items: flex-end; gap: 4px; height: 60px; margin-top: 8px; }\n.vital-bar { background: #5dade2; border-radius: 3px 3px 0 0; min-width: 24px; }\n</style>\n</head>\n<body>\n  <div class='hidden' style='display:none' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <header class=\"mc-header\">\n    <div class=\"logo\">My<span>Chart</span></div>\n    <div class=\"user-info\">\n      <details class=\"proxy-switcher\">\n      <summary><span class=\"proxy-switcher-label\">Viewing</span><strong>Homer Jay Simpson</strong><span class=\"proxy-switcher-caret\">▾</span></summary>\n      <div class=\"proxySelectorDropDown\">\n        <div class=\"proxy-switcher-heading\">Switch patient record</div>\n        <a class=\"proxySubjectLink currentContext\" data-id=\"WP-2KQZ8XVC5MJH4RTLN9PWY7BDF3SGA6EU1KXNQZ2RVJM8HTCBW5YLDP4FGS7AKEN3QRXZ6UVJ9MTHW1C\" href=\"/MyChart/inside.asp\" aria-label=\"Access your record\"><span class=\"proxySelectorDropDownNameEllipsis\">Homer Jay Simpson</span></a>\n        <a class=\"proxySubjectLink\" data-id=\"WP-7NQK4XZC2VJH8RTLM3PWY6BDF9SGA5EU1KXNQZ7RVJM2HTCBW4YLDP8FGS3AKEN6QRXZ9UVJ5MTHW2C\" href=\"/MyChart/inside.asp?mode=proxyswitch&amp;action=switchcontext&amp;src=0&amp;eid=WP-7NQK4XZC2VJH8RTLM3PWY6BDF9SGA5EU1KXNQZ7RVJM2HTCBW4YLDP8FGS3AKEN6QRXZ9UVJ5MTHW2C\" aria-label=\"Access Bart Simpson's record\"><span class=\"proxySelectorDropDownNameEllipsis\">Bart Simpson</span></a>\n        <a class=\"proxySubjectLink\" data-id=\"WP-3MFTJ9WQ2XKVN7RBZ5HLC8PYDA4GSEU6KMWJ1QRXTV9NZBHFC2LPD7YSGA5EK3UNQXWRJ8MVTZ6HC4\" href=\"/MyChart/inside.asp?mode=proxyswitch&amp;action=switchcontext&amp;src=0&amp;eid=WP-3MFTJ9WQ2XKVN7RBZ5HLC8PYDA4GSEU6KMWJ1QRXTV9NZBHFC2LPD7YSGA5EK3UNQXWRJ8MVTZ6HC4\" aria-label=\"Access Lisa Simpson's record\"><span class=\"proxySelectorDropDownNameEllipsis\">Lisa Simpson</span></a>\n        <a class=\"proxySubjectLink\" data-id=\"WP-9XVKZ2QM7WTNJ5RBH3LFC8PYDA6GSEU4KMWJ1QRXTV2NZBHFC9LPD5YSGA7EK3UNQXWRJ4MVTZ8HC6\" href=\"/MyChart/inside.asp?mode=proxyswitch&amp;action=switchcontext&amp;src=0&amp;eid=WP-9XVKZ2QM7WTNJ5RBH3LFC8PYDA6GSEU4KMWJ1QRXTV2NZBHFC9LPD5YSGA7EK3UNQXWRJ4MVTZ8HC6\" aria-label=\"Access Maggie Simpson's record\"><span class=\"proxySelectorDropDownNameEllipsis\">Maggie Simpson</span></a>\n        <a class=\"proxySubjectLink\" data-id=\"WP-5HCQ8NWZ3KTVJ2RBM7LFX9PYDA1GSEU4KMWJ6QRXTV8NZBHFC3LPD2YSGA9EK7UNQXWRJ5MVTZ1HC8\" href=\"/MyChart/inside.asp?mode=proxyswitch&amp;action=switchcontext&amp;src=0&amp;eid=WP-5HCQ8NWZ3KTVJ2RBM7LFX9PYDA1GSEU4KMWJ6QRXTV8NZBHFC3LPD2YSGA9EK7UNQXWRJ5MVTZ1HC8\" aria-label=\"Access Lisa (Shelbyville Clinic)'s record\"><span class=\"proxySelectorDropDownNameEllipsis\">Lisa (Shelbyville Clinic)</span></a>\n      </div>\n    </details>\n      <a href=\"/MyChart/Authentication/Login\">Sign out</a>\n    </div>\n  </header>\n  <div class=\"mc-layout\">\n    <nav class=\"mc-sidebar\">\n    <div class=\"nav-group\">\n      <div class=\"nav-group-title\">Overview</div>\n      \n        <a href=\"/MyChart/Home\" class=\"\">\n          <span class=\"nav-icon\">🏠</span>Home\n        </a>\n      \n        <a href=\"/MyChart/Messaging\" class=\"\">\n          <span class=\"nav-icon\">💬</span>Messages\n        </a>\n      \n        <a href=\"/MyChart/Visits\" class=\"\">\n          <span class=\"nav-icon\">📅</span>Visits\n        </a>\n      \n    </div>\n  \n    <div class=\"nav-group\">\n      <div class=\"nav-group-title\">Health</div>\n      \n        <a href=\"/MyChart/TestResults\" class=\"\">\n          <spa
… (truncated; 91605 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (12497 chars)</summary>

- **totalDue**: 315
- **notice**: MyChart did not load 1 of 4 charge rows on guarantor account 742 (service dates Mar 1, 2024). They are listed under unloadedVisits and left out of visits, so the visit list is incomplete — their charges are unknown, not $0.00. The account balances come from the billing summary and are not affected. For rows marked returned_empty, MyChart answered with no detail; its own billing page can't show them either.

## accounts (2)

### accounts 1

- **guarantorNumber**: 742
- **patientName**: Homer Simpson
- **amountDueNumber**: 275
- **paymentUrl**: (none)

#### visits (3)

##### visits 1

- **category**: InformationalVisitList
- **StartDateDisplay**: Jan 10, 2026
- **DateRangeDisplay**: (none)
- **Description**: Annual Physical at Springfield General Hospital
- **Patient**: Patient: Homer Simpson
- **Provider**: Provider: Julius Hibbert, MD
- **HospitalAccountDisplay**: Account #HS-742-001
- **HospitalAccountId**: HS-742-001
- **PrimaryPayer**: Primary Payer: Springfield Nuclear Power Plant Employee Health Plan
- **ChargeAmount**: $500.00
- **InsurancePaymentAmount**: $0.00
- **InsuranceAmountDue**: $150.00
- **InsuranceEstimatedPaymentAmount**: (none)
- **InsuranceAmountDueRaw**: 150
- **SelfPaymentAmount**: $75.00
- **SelfAmountDue**: $275.00
- **SelfAmountDueRaw**: 275
- **SelfAdjustmentAmount**: (none)
- **SelfDiscountAmount**: (none)
- **SelfBadDebtAmount**: (none)
- **SelfBadDebtAmountRaw**: 0
- **SelfPaymentPlanAmountDue**: (none)
- **SelfPaymentPlanAmountDueRaw**: 0
- **NotOnPlanAmount**: (none)
- **NotOnPlanAmountRaw**: 0
- **ContestedChargeAmount**: (none)
- **ContestedPaymentAmount**: (none)
- **SurchargeAmount**: (none)
- **TaxOrSurcharge**: (none)
- **IsPatientNotResponsible**: false
- **PatientNotResponsibleYet**: false
- **IsOnPaymentPlan**: false
- **IsNotOnPaymentPlan**: true
- **IsBadDebtHAR**: false
- **IsBadDebtVisit**: (none)
- **IsContestedHAR**: (none)
- **IsClosedHospitalAccount**: false
- **AdjustmentsOnly**: false
- **PatFriendlyAccountStatusAccessibleText**: Account status: Outstanding
- **EstimateInfo**: (none)

###### AgencyInformation

- **Name**: (none)
- **PhoneNumber**: (none)
- **AgencyInformationDescription**: (none)

###### ProcedureList (2)

| DescriptionText | Amount | SelfAmountDue | InsuranceAmountDue | IsContested | HasAmountDue | PaymentList | SelfBadDebtAmount | HasBadDebtAmount | AdjustmentsOnly | BillingSystem |
| - | - | - | - | - | - | - | - | - | - | - |
| Office Visit, Established Patient - Annual Physical | $350.00 | $275.00 | (none) | false | true | | (none) | false | false | 1 |
| Lab Work - Lipid Panel | $150.00 | $0.00 | (none) | false | false | | (none) | false | false | 1 |
- **ProcedureGroupList**: (none)
- **CoverageInfoList**: (none)

##### visits 2

- **category**: UnifiedVisitList
- **StartDateDisplay**: Mar 14, 2025
- **DateRangeDisplay**: (none)
- **Description**: Physical Therapy at Springfield General Hospital
- **Patient**: Patient: Homer Simpson
- **Provider**: Provider: Julius Hibbert, MD
- **HospitalAccountDisplay**: Account #HS-742-002
- **HospitalAccountId**: HS-742-002
- **PrimaryPayer**: Primary Payer: Springfield Nuclear Power Plant Employee Health Plan
- **ChargeAmount**: $450.00
- **InsurancePaymentAmount**: $360.00
- **InsuranceAmountDue**: $0.00
- **InsuranceEstimatedPaymentAmount**: (none)
- **InsuranceAmountDueRaw**: 0
- **SelfPaymentAmount**: $0.00
- **SelfAmountDue**: $90.00
- **SelfAmountDueRaw**: 90
- **SelfAdjustmentAmount**: (none)
- **SelfDiscountAmount**: (none)
- **SelfBadDebtAmount**: (none)
- **SelfBadDebtAmountRaw**: 0
- **SelfPaymentPlanAmountDue**: (none)
- **SelfPaymentPlanAmountDueRaw**: 0
- **NotOnPlanAmount**: (none)
- **NotOnPlanAmountRaw**: 0
- **ContestedChargeAmount**: (none)
- **ContestedPaymentAmount**: (none)
- **SurchargeAmount**: (none)
- **TaxOrSurcharge**: 0
- **IsPatientNotResponsible**: false
- **PatientNotResponsibleYet**: false
- **IsOnPaymentPlan**: false
- **IsNotOnPaymentPlan**: false
- **IsBadDebtHAR**: (none)
- **IsBadDebtVisit**: false
- **IsContestedHAR**: false
- **IsClosedHospitalAccount**: false
- **AdjustmentsOnly**: false
- **PatFriendlyAccountStatusAccessibleText**: Account status: Paid in full
- **EstimateInfo**: (none)

###### AgencyInformation

- **Name**: (none)
- **PhoneNumber**: (none)
- **AgencyInformationDescription**: (none)

###### ProcedureList (2)

| DescriptionText | Amount | SelfAmountDue | InsuranceAmountDue | IsContested | HasAmountDue | PaymentList | SelfBadDebtAmount | HasBadDebtAmount | AdjustmentsOnly | BillingSystem |
| - | - | - | - | - | - | - | - | - | - | - |
| Physical Therapy Evaluation - 97161 (CPT®) | $250.00 | $90.00 | (none) | false | true | | (none) | false | false | 2 |
| Therapeutic Exercise - 97110 (CPT®) | $200.00 | $0.00 | (none) | false | false | | (none) | false | false | 2 |
- **ProcedureGroupList**: (none)

###### CoverageInfoList (1)

###### CoverageInfoList 1

- **CoverageName**: Springfield Nuclear Power Plant Employee Health Plan
- **Billed**: $450.00
- **Covered**: -$360.00
- **PendingInsurance**: (none)
- **RemainingResponsibility**: $90.00
- **Copay**: $90.00
- **Deductible**: (none)
- **Coinsurance**: (none)
- **NotCovered**: (none)

###### Benefits (1)

| Name | Amount |
| - | - |
| Copay | $90.00 |

##### visits 3

- **category**: UnifiedVisitList
- **StartDateDisplay**: Aug 2, 2024
- **DateRangeDisplay**: (none)
- **Description**: Emergency Department at Springfield General Hospital
- **Patient**: Patient: Homer Simpson
- **Provider**: (none)
- **HospitalAccountDisplay**: Account #HS-742-003
- **HospitalAccountId**: HS-742-003
- **PrimaryPayer**: Primary Payer: Springfield Nuclear Power Plant Employee Health Plan
- **ChargeAmount**: $325.00
- **InsurancePaymentAmount**: $325.00
- **InsuranceAmountDue**: $0.00
- **InsuranceEstimatedPaymentAmount**: (none)
- **InsuranceAmountDueRaw**: 0
- **SelfPaymentAmount**: $0.00
- **SelfAmountDue**: $0.00
- **SelfAmountDueRaw**: 0
- **SelfAdjustmentAmount**: (none)
- **SelfDiscountAmount**: (none)
- **SelfBadDebtAmount**: (none)
- **SelfBadDebtAmountRaw**: 0
- **SelfPaymentPlanAmountDue**: (none)
- **SelfPaymentPlanAmountDueRaw**: 0
- **NotOnPlanAmount**: (none)
- **NotOnPlanAmountRaw**: 0
- **ContestedChargeAmount**: (none)
- **ContestedPaymentAmount**: (none)
- **SurchargeAmount**: (none)
- **TaxOrSurcharge**: 0
- **IsPatientNotResponsible**: false
- **PatientNotResponsibleYet**: false
- **IsOnPaymentPlan**: false
- **IsNotOnPaymentPlan**: false
- **IsBadDebtHAR**: (none)
- **IsBadDebtVisit**: false
- **IsContestedHAR**: false
- **IsClosedHospitalAccount**: false
- **AdjustmentsOnly**: false
- **PatFriendlyAccountStatusAccessibleText**: Account status: Paid in full
- **EstimateInfo**: (none)

###### AgencyInformation

- **Name**: (none)
- **PhoneNumber**: (none)
- **AgencyInformationDescription**: (none)

###### ProcedureList (1)

| DescriptionText | Amount | SelfAmountDue | InsuranceAmountDue | IsContested | HasAmountDue | PaymentList | SelfBadDebtAmount | HasBadDebtAmount | AdjustmentsOnly | BillingSystem |
| - | - | - | - | - | - | - | - | - | - | - |
| Office Visit, New Patient - 99203 (CPT®) | $325.00 | $0.00 | (none) | false | false | | (none) | false | false | 2 |
- **ProcedureGroupList**: (none)
- **CoverageInfoList**: (none)

#### unloadedVisits (1)

| category | StartDate | StartDateDisplay | BillingSystemDisplay | reason |
| - | - | - | - | - |
| UnifiedVisitList | 66900 | Mar 1, 2024 | Hospital Services | returned_empty |
- **VisitListAmount**: (empty)
- **BadDebtVisitListAmount**: (empty)
- **PaymentPlanVisitListAmount**: (empty)
- **NotPaymentPlanVisitListAmount**: (empty)
- **AdvanceBillVisitListAmount**: (empty)
- **AdjustmentVisitListAmount**: (empty)
- **VisitAutoPayVisitListAmount**: (empty)
- **ContestedVisitListAmount**: (empty)
- **PaymentPlanVisitListAutoPayAmount**: (none)
- **PaymentPlanVisitListScheduledDate**: (none)
- **EstimatedPaymentPlanBalance**: (none)
- **PaymentPlanVisitListPostResolutionAmount**: (empty)
- **CanMakePayment**: true
- **URLMakePayment**: (none)
- **HasUnconvertedPBVisits**: false
- **HasVisits**: true

#### PartialPaymentPlanAlert

- **Code**: 0

##### Banner

- **HeaderText**: (empty)
- **DetailText**: (empty)
- **UndistributedPayments**: (none)

#### SharedAgencyInformation

- **Name**: (empty)
- **PhoneNumber**: (empty)

#### statements (1)

| dateISO | FormattedDateDisplay | DateDisplay | Description | SubText | StatementAmountDisplay | IsRead | IsDetailBill | IsPaperless | ServiceDateStart | ServiceDateEnd | RecordID |
| - | - | - | - | - | - | - | - | - | - | - | - |
| 2026-01-15 | Jan 15, 2026 | 20260115 | Sent via postal mail | (empty) | $350.00 | false | false | false | (none) | (none) | HOMER-REC-001 |

#### payments (2)

##### payments 1

- **FormattedDateDisplay**: Jan 20, 2026
- **Description**: MyChart Payment
- **SubText**: (none)
- **PaymentAmountDisplay**: $75.00
- **UndistributedAmountDisplay**: (none)

###### Receipt

- **DisplayNumber**: (empty)
- **SerialNumber**: (empty)

##### payments 2

- **FormattedDateDisplay**: Dec 5, 2025
- **Description**: MyChart Payment
- **SubText**: (none)
- **PaymentAmountDisplay**: $150.00
- **UndistributedAmountDisplay**: (none)

###### Receipt

- **DisplayNumber**: (empty)
- **SerialNumber**: (empty)

- **unavailable**: (none)

### accounts 2

- **guarantorNumber**: 743
- **patientName**: Homer Simpson
- **amountDueNumber**: 40
- **paymentUrl**: (none)

#### visits (1)

##### visits 1

- **category**: InformationalVisitList
- **StartDateDisplay**: Feb 14, 2025
- **DateRangeDisplay**: (none)
- **Description**: Lab Visit at Springfield Physician Associates
- **Patient**: Patient: Homer Simpson
- **Provider**: Provider: Julius Hibbert, MD
- **HospitalAccountDisplay**: Account #HS-743-001
- **HospitalAccountId**: HS-743-001
- **PrimaryPayer**: Primary Payer: Springfield Nuclear Power Plant Employee Health Plan
- **ChargeAmount**: $120.00
- **InsurancePaymentAmount**: $0.00
- **InsuranceAmountDue**: $80.00
- **InsuranceEstimatedPaymentAmount**: (none)
- **InsuranceAmountDueRaw**: 80
- **SelfPaymentAmount**: $0.00
- **SelfAmountDue**: $40.00
- **SelfAmountDueRaw**: 40
- **SelfAdjustmentAmount**: (none)
- **SelfDiscountAmount**: (none)
- **SelfBadDebtAmount**: (none)
- **SelfBadDebtAmountRaw**: 0
- **SelfPaymentPlanAmountDue**: (none)
- **SelfPaymentPlanAmountDueRaw**: 0
- **NotOnPlanAmount**: (none)
- **NotOnPlanAmountRaw**: 0
- **ContestedChargeAmount**: (none)
- **ContestedPaymentAmount**: (none)
- **SurchargeAmount**: (none)
- **TaxOrSurcharge**: (none)
- **IsPatientNotResponsible**: false
- **PatientNotResponsibleYet**: false
- **IsOnPaymentPlan**: false
- **IsNotOnPaymentPlan**: true
- **IsBadDebtHAR**: false
- **IsBadDebtVisit**: (none)
- **IsContestedHAR**: (none)
- **IsClosedHospitalAccount**: false
- **AdjustmentsOnly**: false
- **PatFriendlyAccountStatusAccessibleText**: Account status: Outstanding
- **EstimateInfo**: (none)

###### AgencyInformation

- **Name**: (none)
- **PhoneNumber**: (none)
- **AgencyInformationDescription**: (none)

###### ProcedureList (1)

| DescriptionText | Amount | SelfAmountDue | InsuranceAmountDue | IsContested | HasAmountDue | PaymentList | SelfBadDebtAmount | HasBadDebtAmount | AdjustmentsOnly | BillingSystem |
| - | - | - | - | - | - | - | - | - | - | - |
| Lab Work - Comprehensive Metabolic Panel | $120.00 | $40.00 | (none) | false | true | | (none) | false | false | 1 |
- **ProcedureGroupList**: (none)
- **CoverageInfoList**: (none)

- **unloadedVisits**: (none)
- **VisitListAmount**: (empty)
- **BadDebtVisitListAmount**: (empty)
- **PaymentPlanVisitListAmount**: (empty)
- **NotPaymentPlanVisitListAmount**: (empty)
- **AdvanceBillVisitListAmount**: (empty)
- **AdjustmentVisitListAmount**: (empty)
- **VisitAutoPayVisitListAmount**: (empty)
- **ContestedVisitListAmount**: (empty)
- **PaymentPlanVisitListAutoPayAmount**: (none)
- **PaymentPlanVisitListScheduledDate**: (none)
- **EstimatedPaymentPlanBalance**: (none)
- **PaymentPlanVisitListPostResolutionAmount**: (empty)
- **CanMakePayment**: true
- **URLMakePayment**: (none)
- **HasUnconvertedPBVisits**: false
- **HasVisits**: true

#### PartialPaymentPlanAlert

- **Code**: 0

##### Banner

- **HeaderText**: (empty)
- **DetailText**: (empty)
- **UndistributedPayments**: (none)

#### SharedAgencyInformation

- **Name**: (empty)
- **PhoneNumber**: (empty)
- **statements**: (none)
- **payments**: (none)
- **unavailable**: (none)

</details>

<details>
<summary><code>mode: concise</code> (3389 chars)</summary>

- **totalDue**: 315
- **notice**: MyChart did not load 1 of 4 charge rows on guarantor account 742 (service dates Mar 1, 2024). They are listed under unloadedVisits and left out of visits, so the visit list is incomplete — their charges are unknown, not $0.00. The account balances come from the billing summary and are not affected. For rows marked returned_empty, MyChart answered with no detail; its own billing page can't show them either.

## accounts (2)

### accounts 1

- **guarantorNumber**: 742
- **patientName**: Homer Simpson
- **amountDueNumber**: 275

#### visits (3)

##### visits 1

- **StartDateDisplay**: Jan 10, 2026
- **DateRangeDisplay**: (none)
- **Description**: Annual Physical at Springfield General Hospital
- **Patient**: Patient: Homer Simpson
- **Provider**: Provider: Julius Hibbert, MD
- **PrimaryPayer**: Primary Payer: Springfield Nuclear Power Plant Employee Health Plan
- **ChargeAmount**: $500.00
- **InsurancePaymentAmount**: $0.00
- **InsuranceAmountDue**: $150.00
- **SelfPaymentAmount**: $75.00
- **SelfAmountDue**: $275.00
- **category**: InformationalVisitList

##### visits 2

- **StartDateDisplay**: Mar 14, 2025
- **DateRangeDisplay**: (none)
- **Description**: Physical Therapy at Springfield General Hospital
- **Patient**: Patient: Homer Simpson
- **Provider**: Provider: Julius Hibbert, MD
- **PrimaryPayer**: Primary Payer: Springfield Nuclear Power Plant Employee Health Plan
- **ChargeAmount**: $450.00
- **InsurancePaymentAmount**: $360.00
- **InsuranceAmountDue**: $0.00
- **SelfPaymentAmount**: $0.00
- **SelfAmountDue**: $90.00
- **category**: UnifiedVisitList

##### visits 3

- **StartDateDisplay**: Aug 2, 2024
- **DateRangeDisplay**: (none)
- **Description**: Emergency Department at Springfield General Hospital
- **Patient**: Patient: Homer Simpson
- **Provider**: (none)
- **PrimaryPayer**: Primary Payer: Springfield Nuclear Power Plant Employee Health Plan
- **ChargeAmount**: $325.00
- **InsurancePaymentAmount**: $325.00
- **InsuranceAmountDue**: $0.00
- **SelfPaymentAmount**: $0.00
- **SelfAmountDue**: $0.00
- **category**: UnifiedVisitList

#### statements (1)

| dateISO | FormattedDateDisplay | Description | StatementAmountDisplay | IsRead | RecordID |
| - | - | - | - | - | - |
| 2026-01-15 | Jan 15, 2026 | Sent via postal mail | $350.00 | false | HOMER-REC-001 |

#### payments (2)

| FormattedDateDisplay | Description | PaymentAmountDisplay |
| - | - | - |
| Jan 20, 2026 | MyChart Payment | $75.00 |
| Dec 5, 2025 | MyChart Payment | $150.00 |

#### unloadedVisits (1)

| StartDateDisplay | reason |
| - | - |
| Mar 1, 2024 | returned_empty |
- **unavailable**: (none)

### accounts 2

- **guarantorNumber**: 743
- **patientName**: Homer Simpson
- **amountDueNumber**: 40

#### visits (1)

##### visits 1

- **StartDateDisplay**: Feb 14, 2025
- **DateRangeDisplay**: (none)
- **Description**: Lab Visit at Springfield Physician Associates
- **Patient**: Patient: Homer Simpson
- **Provider**: Provider: Julius Hibbert, MD
- **PrimaryPayer**: Primary Payer: Springfield Nuclear Power Plant Employee Health Plan
- **ChargeAmount**: $120.00
- **InsurancePaymentAmount**: $0.00
- **InsuranceAmountDue**: $80.00
- **SelfPaymentAmount**: $0.00
- **SelfAmountDue**: $40.00
- **category**: InformationalVisitList

- **statements**: (none)
- **payments**: (none)
- **unloadedVisits**: (none)
- **unavailable**: (none)

</details>

<details>
<summary><code>mode: json</code> (10627 chars)</summary>

```json
{
  "totalDue": 315,
  "notice": "MyChart did not load 1 of 4 charge rows on guarantor account 742 (service dates Mar 1, 2024). They are listed under unloadedVisits and left out of visits, so the visit list is incomplete — their charges are unknown, not $0.00. The account balances come from the billing summary and are not affected. For rows marked returned_empty, MyChart answered with no detail; its own billing page can't show them either.",
  "accounts": [
    {
      "guarantorNumber": "742",
      "patientName": "Homer Simpson",
      "amountDueNumber": 275,
      "paymentUrl": null,
      "visits": [
        {
          "category": "InformationalVisitList",
          "StartDateDisplay": "Jan 10, 2026",
          "DateRangeDisplay": null,
          "Description": "Annual Physical at Springfield General Hospital",
          "Patient": "Patient: Homer Simpson",
          "Provider": "Provider: Julius Hibbert, MD",
          "HospitalAccountDisplay": "Account #HS-742-001",
          "HospitalAccountId": "HS-742-001",
          "PrimaryPayer": "Primary Payer: Springfield Nuclear Power Plant Employee Health Plan",
          "ChargeAmount": "$500.00",
          "InsurancePaymentAmount": "$0.00",
          "InsuranceAmountDue": "$150.00",
          "InsuranceEstimatedPaymentAmount": null,
          "InsuranceAmountDueRaw": 150,
          "SelfPaymentAmount": "$75.00",
          "SelfAmountDue": "$275.00",
          "SelfAmountDueRaw": 275,
          "SelfAdjustmentAmount": null,
          "SelfDiscountAmount": null,
          "SelfBadDebtAmount": null,
          "SelfBadDebtAmountRaw": 0,
          "SelfPaymentPlanAmountDue": null,
          "SelfPaymentPlanAmountDueRaw": 0,
          "NotOnPlanAmount": null,
          "NotOnPlanAmountRaw": 0,
          "ContestedChargeAmount": null,
          "ContestedPaymentAmount": null,
          "SurchargeAmount": null,
          "TaxOrSurcharge": null,
          "IsPatientNotResponsible": false,
          "PatientNotResponsibleYet": false,
          "IsOnPaymentPlan": false,
          "IsNotOnPaymentPlan": true,
          "IsBadDebtHAR": false,
          "IsBadDebtVisit": null,
          "IsContestedHAR": null,
          "IsClosedHospitalAccount": false,
          "AdjustmentsOnly": false,
          "PatFriendlyAccountStatusAccessibleText": "Account status: Outstanding",
          "EstimateInfo": null,
          "AgencyInformation": {
            "Name": null,
            "PhoneNumber": null
          },
          "AgencyInformationDescription": null,
          "ProcedureList": [
            {
              "DescriptionText": "Office Visit, Established Patient - Annual Physical",
              "Amount": "$350.00",
              "SelfAmountDue": "$275.00",
              "InsuranceAmountDue": null,
              "IsContested": false,
              "HasAmountDue": true,
              "PaymentList": [],
              "SelfBadDebtAmount": null,
              "HasBadDebtAmount": false,
              "AdjustmentsOnly": false,
              "BillingSystem": 1
            },
            {
              "DescriptionText": "Lab Work - Lipid Panel",
              "Amount": "$150.00",
              "SelfAmountDue": "$0.00",
              "InsuranceAmountDue": null,
              "IsContested": false,
              "HasAmountDue": false,
              "PaymentList": [],
              "SelfBadDebtAmount": null,
              "HasBadDebtAmount": false,
              "AdjustmentsOnly": false,
              "BillingSystem": 1
            }
          ],
          "ProcedureGroupList": [],
          "CoverageInfoList": []
        },
        {
          "category": "UnifiedVisitList",
          "StartDateDisplay": "Mar 14, 2025",
          "DateRangeDisplay": null,
          "Description": "Physical Therapy at Springfield General Hospital",
          "Patient": "Patient: Homer Simpson",
          "Provider": "Provider: Julius Hibbert, MD",
          "HospitalAccountDisplay": "Account #HS-742-002",
          "HospitalAccountId": "HS-742-002",
          "PrimaryPayer": "Primary Payer: Springfield Nuclear Power Plant Employee Health Plan",
          "ChargeAmount": "$450.00",
          "InsurancePaymentAmount": "$360.00",
          "InsuranceAmountDue": "$0.00",
          "InsuranceEstimatedPaymentAmount": null,
          "InsuranceAmountDueRaw": 0,
          "SelfPaymentAmount": "$0.00",
          "SelfAmountDue": "$90.00",
          "SelfAmountDueRaw": 90,
          "SelfAdjustmentAmount": null,
          "SelfDiscountAmount": null,
          "SelfBadDebtAmount": null,
          "SelfBadDebtAmountRaw": 0,
          "SelfPaymentPlanAmountDue": null,
          "SelfPaymentPlanAmountDueRaw": 0,
          "NotOnPlanAmount": null,
          "NotOnPlanAmountRaw": 0,
          "ContestedChargeAmount": null,
          "ContestedPaymentAmount": null,
          "SurchargeAmount": null,
          "TaxOrSurcharge": 0,
          "IsPatientNotResponsible": false,
          "PatientNotResponsibleYet": false,
          "IsOnPaymentPlan": false,
          "IsNotOnPaymentPlan": false,
          "IsBadDebtHAR": null,
          "IsBadDebtVisit": false,
          "IsContestedHAR": false,
          "IsClosedHospitalAccount": false,
          "AdjustmentsOnly": false,
          "PatFriendlyAccountStatusAccessibleText": "Account status: Paid in full",
          "EstimateInfo": null,
          "AgencyInformation": {
            "Name": null,
            "PhoneNumber": null
          },
          "AgencyInformationDescription": null,
          "ProcedureList": [
            {
              "DescriptionText": "Physical Therapy Evaluation - 97161 (CPT®)",
              "Amount": "$250.00",
              "SelfAmountDue": "$90.00",
              "InsuranceAmountDue": null,
              "IsContested": false,
              "HasAmountDue": true,
              "PaymentList": [],
              "SelfBadDebtAmount": null,
              "HasBadDebtAmount": false,
              "AdjustmentsOnly": false,
              "BillingSystem": 2
            },
            {
              "DescriptionText": "Therapeutic Exercise - 97110 (CPT®)",
              "Amount": "$200.00",
              "SelfAmountDue": "$0.00",
              "InsuranceAmountDue": null,
              "IsContested": false,
              "HasAmountDue": false,
              "PaymentList": [],
              "SelfBadDebtAmount": null,
              "HasBadDebtAmount": false,
              "AdjustmentsOnly": false,
              "BillingSystem": 2
            }
          ],
          "ProcedureGroupList": [],
          "CoverageInfoList": [
            {
              "CoverageName": "Springfield Nuclear Power Plant Employee Health Plan",
              "Billed": "$450.00",
              "Covered": "-$360.00",
              "PendingInsurance": null,
              "RemainingResponsibility": "$90.00",
              "Copay": "$90.00",
              "Deductible": null,
              "Coinsurance": null,
              "NotCovered": null,
              "Benefits": [
                {
                  "Name": "Copay",
                  "Amount": "$90.00"
                }
              ]
            }
          ]
        },
        {
          "category": "UnifiedVisitList",
          "StartDateDisplay": "Aug 2, 2024",
          "DateRangeDisplay": null,
          "Description": "Emergency Department at Springfield General Hospital",
          "Patient": "Patient: Homer Simpson",
          "Provider": null,
          "HospitalAccountDisplay": "Account #HS-742-003",
          "HospitalAccountId": "HS-742-003",
          "PrimaryPayer": "Primary Payer: Springfield Nuclear Power Plant Employee Health Plan",
          "ChargeAmount": "$325.00",
          "InsurancePaymentAmount": "$325.00",
          "InsuranceAmountDue": "$0.00",
          "InsuranceEstimatedPaymentAmount": null,
          "InsuranceAmountDueRaw": 0,
          "SelfPaymentAmount": "$0.00",
          "SelfAmountDue": "$0.00",
          "SelfAmountDueRaw": 0,
          "SelfAdjustmentAmount": null,
          "SelfDiscountAmount": null,
          "SelfBadDebtAmount": null,
          "SelfBadDebtAmountRaw": 0,
          "SelfPaymentPlanAmountDue": null,
          "SelfPaymentPlanAmountDueRaw": 0,
          "NotOnPlanAmount": null,
          "NotOnPlanAmountRaw": 0,
          "ContestedChargeAmount": null,
          "ContestedPaymentAmount": null,
          "SurchargeAmount": null,
          "TaxOrSurcharge": 0,
          "IsPatientNotResponsible": false,
          "PatientNotResponsibleYet": false,
          "IsOnPaymentPlan": false,
          "IsNotOnPaymentPlan": false,
          "IsBadDebtHAR": null,
          "IsBadDebtVisit": false,
          "IsContestedHAR": false,
          "IsClosedHospitalAccount": false,
          "AdjustmentsOnly": false,
          "PatFriendlyAccountStatusAccessibleText": "Account status: Paid in full",
          "EstimateInfo": null,
          "AgencyInformation": {
            "Name": null,
            "PhoneNumber": null
          },
          "AgencyInformationDescription": null,
          "ProcedureList": [
            {
              "DescriptionText": "Office Visit, New Patient - 99203 (CPT®)",
              "Amount": "$325.00",
              "SelfAmountDue": "$0.00",
              "InsuranceAmountDue": null,
              "IsContested": false,
              "HasAmountDue": false,
              "PaymentList": [],
              "SelfBadDebtAmount": null,
              "HasBadDebtAmount": false,
              "AdjustmentsOnly": false,
              "BillingSystem": 2
            }
          ],
          "ProcedureGroupList": [],
          "CoverageInfoList": []
        }
      ],
      "unloadedVisits": [
        {
          "category": "UnifiedVisitList",
          "StartDate": 66900,
          "StartDateDisplay": "Mar 1, 2024",
          "BillingSystemDisplay": "Hospital Services",
          "reason": "returned_empty"
        }
      ],
      "VisitListAmount": "",
      "BadDebtVisitListAmount": "",
      "PaymentPlanVisitListAmount": "",
      "NotPaymentPlanVisitListAmount": "",
      "AdvanceBillVisitListAmount": "",
      "AdjustmentVisitListAmount": "",
      "VisitAutoPayVisitListAmount": "",
      "ContestedVisitListAmount": "",
      "PaymentPlanVisitListAutoPayAmount": null,
      "PaymentPlanVisitListScheduledDate": null,
      "EstimatedPaymentPlanBalance": null,
      "PaymentPlanVisitListPostResolutionAmount": "",
      "CanMakePayment": true,
      "URLMakePayment": null,
      "HasUnconvertedPBVisits": false,
      "HasVisits": true,
      "PartialPaymentPlanAlert": {
        "Code": 0,
        "Banner": {
          "HeaderText": "",
          "DetailText": ""
        }
      },
      "UndistributedPayments": [],
      "SharedAgencyInformation": {
        "Name": "",
        "PhoneNumber": ""
      },
      "statements": [
        {
          "dateISO": "2026-01-15",
          "FormattedDateDisplay": "Jan 15, 2026",
          "DateDisplay": "20260115",
          "Description": "Sent via postal mail",
          "SubText": "",
          "StatementAmountDisplay": "$350.00",
          "IsRead": false,
          "IsDetailBill": false,
          "IsPaperless": false,
          "ServiceDateStart": null,
          "ServiceDateEnd": null,
          "RecordID": "HOMER-REC-001"
        }
      ],
      "payments": [
        {
          "FormattedDateDisplay": "Jan 20, 2026",
          "Description": "MyChart Payment",
          "SubText": null,
          "PaymentAmountDisplay": "$75.00",
          "UndistributedAmountDisplay": null,
          "Receipt": {
            "DisplayNumber": "",
            "SerialNumber": ""
          }
        },
        {
          "FormattedDateDisplay": "Dec 5, 2025",
          "Description": "MyChart Payment",
          "SubText": null,
          "PaymentAmountDisplay": "$150.00",
          "UndistributedAmountDisplay": null,
          "Receipt": {
            "DisplayNumber": "",
            "SerialNumber": 
… (truncated; 3748 more characters)
```

</details>

---

### `get_insurance`

Insurance coverages on file: payer, plan, member and group numbers, effective dates. Not the deductible or out-of-pocket maximum — those are get_insurance_benefits.

<details>
<summary><code>mode: raw</code> (2002 chars)</summary>

```json
{
  "ActiveCoverages": [
    {
      "CoverageId": "WP-COVERAGE-SNPP-1",
      "CoverageName": "Springfield Nuclear Power Plant Employee Health Plan (PPO)",
      "Index": "",
      "Status": 1,
      "CoverageType": 1,
      "PayorId": "",
      "PayorName": "Springfield Mutual Health",
      "PlanName": "SNPP Employee PPO",
      "SubscriberId": "HSJ-12345",
      "SubscriberName": "Homer J Simpson",
      "SubscriberFirstName": "",
      "SubscriberLastName": "",
      "SubscriberDateOfBirth": null,
      "SubscriberIsSelf": true,
      "MemberId": "HSJ-12345",
      "MemberName": "Homer J Simpson",
      "MemberFirstName": null,
      "MemberLastName": null,
      "MemberDateOfBirth": null,
      "GroupNumber": "SNPP-742",
      "Comments": "",
      "PatientIsSubscriber": null,
      "FrontDocument": null,
      "BackDocument": null,
      "IsCoverageDocumentFromPayer": null,
      "CvgCoveredStatus": 0,
      "CvgReason": 0,
      "FormattedEffectiveDate": "01/01/2026",
      "FormattedEndDate": "",
      "Future": false,
      "Termed": false,
      "PbiId": "",
      "SuspendedText": "",
      "CoverageFHIRId": "",
      "OrganizationId": ""
    }
  ],
  "CoveragesPendingSubmission": [
    {
      "CoverageId": "WP-COVERAGE-DENTAL-2",
      "CoverageName": "Springfield Dental Group Plan",
      "Index": "",
      "Status": 1,
      "CoverageType": 1,
      "PayorId": "",
      "PayorName": "Springfield Dental Group",
      "PlanName": "",
      "SubscriberId": "MBS-99001",
      "SubscriberName": "Marge B Simpson",
      "SubscriberFirstName": "",
      "SubscriberLastName": "",
      "SubscriberDateOfBirth": null,
      "SubscriberIsSelf": false,
      "MemberId": "MBS-99001-02",
      "MemberName": "Homer J Simpson",
      "MemberFirstName": null,
      "MemberLastName": null,
      "MemberDateOfBirth": null,
      "GroupNumber": "SDG-100",
      "Comments": "",
      "PatientIsSubscriber": null,
      "FrontDocument": null,
      "BackDocument": null,
      "IsCoverageDocumentFromPayer": null,
      "CvgCoveredStatus": 0,
      "CvgReason": 0,
      "FormattedEffectiveDate": "02/01/2026",
      "FormattedEndDate": "",
      "Future": false,
      "Termed": false,
      "PbiId": "",
      "SuspendedText": "",
      "CoverageFHIRId": "",
      "OrganizationId": ""
    }
  ],
  "CoveragesPendingDeletion": [],
  "CoveragesInReview": [],
  "CoveragesInVerification": [],
  "IsProxyContext": false,
  "Settings": {
    "IsStandAlone": true,
    "CanUpdate": true,
    "CanViewDetails": true,
    "CanPayPremium": false,
    "CanViewInsHub": true,
    "IsInsHubOn": true
  },
  "HasExistingCoveragesInRTE": false
}
```

</details>

<details>
<summary><code>mode: standard</code> (2667 chars)</summary>

## ActiveCoverages (1)

| CoverageId | CoverageName | Index | Status | CoverageType | PayorId | PayorName | PlanName | SubscriberId | SubscriberName | SubscriberFirstName | SubscriberLastName | SubscriberDateOfBirth | SubscriberIsSelf | MemberId | MemberName | MemberFirstName | MemberLastName | MemberDateOfBirth | GroupNumber | Comments | PatientIsSubscriber | FrontDocument | BackDocument | IsCoverageDocumentFromPayer | CvgCoveredStatus | CvgReason | FormattedEffectiveDate | FormattedEndDate | Future | Termed | PbiId | SuspendedText | CoverageFHIRId | OrganizationId | bucket |
| - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| WP-COVERAGE-SNPP-1 | Springfield Nuclear Power Plant Employee Health Plan (PPO) | (empty) | 1 | 1 | (empty) | Springfield Mutual Health | SNPP Employee PPO | HSJ-12345 | Homer J Simpson | (empty) | (empty) | (none) | true | HSJ-12345 | Homer J Simpson | (none) | (none) | (none) | SNPP-742 | (empty) | (none) | (none) | (none) | (none) | 0 | 0 | 01/01/2026 | (empty) | false | false | (empty) | (empty) | (empty) | (empty) | ActiveCoverages |

## CoveragesPendingSubmission (1)

| CoverageId | CoverageName | Index | Status | CoverageType | PayorId | PayorName | PlanName | SubscriberId | SubscriberName | SubscriberFirstName | SubscriberLastName | SubscriberDateOfBirth | SubscriberIsSelf | MemberId | MemberName | MemberFirstName | MemberLastName | MemberDateOfBirth | GroupNumber | Comments | PatientIsSubscriber | FrontDocument | BackDocument | IsCoverageDocumentFromPayer | CvgCoveredStatus | CvgReason | FormattedEffectiveDate | FormattedEndDate | Future | Termed | PbiId | SuspendedText | CoverageFHIRId | OrganizationId | bucket |
| - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| WP-COVERAGE-DENTAL-2 | Springfield Dental Group Plan | (empty) | 1 | 1 | (empty) | Springfield Dental Group | (empty) | MBS-99001 | Marge B Simpson | (empty) | (empty) | (none) | false | MBS-99001-02 | Homer J Simpson | (none) | (none) | (none) | SDG-100 | (empty) | (none) | (none) | (none) | (none) | 0 | 0 | 02/01/2026 | (empty) | false | false | (empty) | (empty) | (empty) | (empty) | CoveragesPendingSubmission |
- **CoveragesPendingDeletion**: (none)
- **CoveragesInReview**: (none)
- **CoveragesInVerification**: (none)
- **hasNoCoverages**: false
- **IsProxyContext**: false

## Settings

- **IsStandAlone**: true
- **CanUpdate**: true
- **CanViewDetails**: true
- **CanPayPremium**: false
- **CanViewInsHub**: true
- **IsInsHubOn**: true

</details>

<details>
<summary><code>mode: concise</code> (433 chars)</summary>

## coverages (2)

| CoverageName | PayorName | MemberId | GroupNumber | FormattedEffectiveDate | bucket |
| - | - | - | - | - | - |
| Springfield Nuclear Power Plant Employee Health Plan (PPO) | Springfield Mutual Health | HSJ-12345 | SNPP-742 | 01/01/2026 | ActiveCoverages |
| Springfield Dental Group Plan | Springfield Dental Group | MBS-99001-02 | SDG-100 | 02/01/2026 | CoveragesPendingSubmission |
- **hasNoCoverages**: false

</details>

<details>
<summary><code>mode: json</code> (2056 chars)</summary>

```json
{
  "ActiveCoverages": [
    {
      "CoverageId": "WP-COVERAGE-SNPP-1",
      "CoverageName": "Springfield Nuclear Power Plant Employee Health Plan (PPO)",
      "Index": "",
      "Status": 1,
      "CoverageType": 1,
      "PayorId": "",
      "PayorName": "Springfield Mutual Health",
      "PlanName": "SNPP Employee PPO",
      "SubscriberId": "HSJ-12345",
      "SubscriberName": "Homer J Simpson",
      "SubscriberFirstName": "",
      "SubscriberLastName": "",
      "SubscriberDateOfBirth": null,
      "SubscriberIsSelf": true,
      "MemberId": "HSJ-12345",
      "MemberName": "Homer J Simpson",
      "MemberFirstName": null,
      "MemberLastName": null,
      "MemberDateOfBirth": null,
      "GroupNumber": "SNPP-742",
      "Comments": "",
      "PatientIsSubscriber": null,
      "FrontDocument": null,
      "BackDocument": null,
      "IsCoverageDocumentFromPayer": null,
      "CvgCoveredStatus": 0,
      "CvgReason": 0,
      "FormattedEffectiveDate": "01/01/2026",
      "FormattedEndDate": "",
      "Future": false,
      "Termed": false,
      "PbiId": "",
      "SuspendedText": "",
      "CoverageFHIRId": "",
      "OrganizationId": "",
      "bucket": "ActiveCoverages"
    }
  ],
  "CoveragesPendingSubmission": [
    {
      "CoverageId": "WP-COVERAGE-DENTAL-2",
      "CoverageName": "Springfield Dental Group Plan",
      "Index": "",
      "Status": 1,
      "CoverageType": 1,
      "PayorId": "",
      "PayorName": "Springfield Dental Group",
      "PlanName": "",
      "SubscriberId": "MBS-99001",
      "SubscriberName": "Marge B Simpson",
      "SubscriberFirstName": "",
      "SubscriberLastName": "",
      "SubscriberDateOfBirth": null,
      "SubscriberIsSelf": false,
      "MemberId": "MBS-99001-02",
      "MemberName": "Homer J Simpson",
      "MemberFirstName": null,
      "MemberLastName": null,
      "MemberDateOfBirth": null,
      "GroupNumber": "SDG-100",
      "Comments": "",
      "PatientIsSubscriber": null,
      "FrontDocument": null,
      "BackDocument": null,
      "IsCoverageDocumentFromPayer": null,
      "CvgCoveredStatus": 0,
      "CvgReason": 0,
      "FormattedEffectiveDate": "02/01/2026",
      "FormattedEndDate": "",
      "Future": false,
      "Termed": false,
      "PbiId": "",
      "SuspendedText": "",
      "CoverageFHIRId": "",
      "OrganizationId": "",
      "bucket": "CoveragesPendingSubmission"
    }
  ],
  "CoveragesPendingDeletion": [],
  "CoveragesInReview": [],
  "CoveragesInVerification": [],
  "hasNoCoverages": false,
  "IsProxyContext": false,
  "Settings": {
    "IsStandAlone": true,
    "CanUpdate": true,
    "CanViewDetails": true,
    "CanPayPremium": false,
    "CanViewInsHub": true,
    "IsInsHubOn": true
  }
}
```

</details>

---

### `get_insurance_benefits`

How much of the deductible and the out-of-pocket maximum has been used, how much is left, and when each resets. MyChart keys these to a billing guarantor account rather than to a coverage, so a patient with two accounts gets one set per account. For the coverages themselves — payer, plan, member id — use get_insurance.

<details>
<summary><code>mode: raw</code> (55161 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/billing-details/GetBenefitsSummary",
      "method": "POST",
      "requestBody": {
        "guarantorId": "WP-BILLING-001",
        "billingSystem": "WP-BILLING-CTX-001"
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "coverageName": "Springfield Nuclear Power Plant Employee Health Plan (PPO)",
        "payerName": "Springfield Mutual Health",
        "payerLogoBlobMagicId": "WP-PAYER-LOGO-001",
        "lastUpdatedText": "Last updated 1/15/2026",
        "benefitsPatientId": "WP-BENEFITS-PAT-001",
        "helpText": "These amounts come from your insurer and may not include your most recent visits.",
        "coverageId": "WP-COVERAGE-SNPP-1",
        "queryKey": "WP-BENEFITS-QUERY-001",
        "noCoverageAvailable": false,
        "hasAmbiguousCoverages": false,
        "hasRTEUpdateInProgress": false,
        "canAccessInsuranceHub": true,
        "canAccessInsuranceSummary": true,
        "canAccessCustomerService": true,
        "canAccessAnyLinks": true,
        "insuranceHubUrl": "/insurance-hub",
        "payerPhoneNumber": "555-0100",
        "showPhoneNumberAsAction": true,
        "showPhoneNumberAsTextOnly": false,
        "showInsuranceSummaryMessage": false,
        "deductible": {
          "type": "Deductible",
          "network": "In Network",
          "name": "In-network deductible",
          "accountBucket": {
            "isLimit": false,
            "type": "",
            "totalAmount": "",
            "usedAmount": "",
            "remainingAmount": "",
            "usedRatio": 0,
            "isTotalZero": false,
            "rollPeriodEndDate": "",
            "rollPeriod": "0",
            "numberOfPeriods": 0,
            "usedOnPrevLevel": ""
          },
          "patientBucket": {
            "isLimit": true,
            "type": "Family",
            "totalAmount": "$2,000.00",
            "usedAmount": "$1,240.00",
            "remainingAmount": "$760.00",
            "usedRatio": 0.62,
            "isTotalZero": false,
            "rollPeriodEndDate": "12/31/2026",
            "rollPeriod": "ConYear",
            "numberOfPeriods": 1,
            "usedOnPrevLevel": ""
          }
        },
        "moop": {
          "type": "MOOP",
          "network": "In Network",
          "name": "In-network out-of-pocket maximum",
          "accountBucket": {
            "isLimit": false,
            "type": "",
            "totalAmount": "",
            "usedAmount": "",
            "remainingAmount": "",
            "usedRatio": 0,
            "isTotalZero": false,
            "rollPeriodEndDate": "",
            "rollPeriod": "0",
            "numberOfPeriods": 0,
            "usedOnPrevLevel": ""
          },
          "patientBucket": {
            "isLimit": true,
            "type": "Family",
            "totalAmount": "$6,000.00",
            "usedAmount": "$1,240.00",
            "remainingAmount": "$4,760.00",
            "usedRatio": 0.2067,
            "isTotalZero": false,
            "rollPeriodEndDate": "12/31/2026",
            "rollPeriod": "ConYear",
            "numberOfPeriods": 1,
            "usedOnPrevLevel": ""
          }
        },
        "insuranceLimit": {
          "type": "Limit",
          "network": "In Network",
          "name": "In-network benefit limit",
          "accountBucket": {
            "isLimit": false,
            "type": "",
            "totalAmount": "",
            "usedAmount": "",
            "remainingAmount": "",
            "usedRatio": 0,
            "isTotalZero": false,
            "rollPeriodEndDate": "",
            "rollPeriod": "0",
            "numberOfPeriods": 0,
            "usedOnPrevLevel": ""
          },
          "patientBucket": {
            "isLimit": false,
            "type": "",
            "totalAmount": "",
            "usedAmount": "",
            "remainingAmount": "",
            "usedRatio": 0,
            "isTotalZero": false,
            "rollPeriodEndDate": "",
            "rollPeriod": "0",
            "numberOfPeriods": 0,
            "usedOnPrevLevel": ""
          }
        }
      }
    },
    {
      "path": "/api/billing-details/GetBenefitsSummary",
      "method": "POST",
      "requestBody": {
        "guarantorId": "WP-BILLING-002",
        "billingSystem": "WP-BILLING-CTX-002"
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "coverageName": "",
        "payerName": "",
        "payerLogoBlobMagicId": "",
        "lastUpdatedText": "",
        "benefitsPatientId": "",
        "helpText": "",
        "coverageId": "",
        "queryKey": "",
        "noCoverageAvailable": true,
        "hasAmbiguousCoverages": false,
        "hasRTEUpdateInProgress": false,
        "canAccessInsuranceHub": false,
        "canAccessInsuranceSummary": false,
        "canAccessCustomerService": false,
        "canAccessAnyLinks": false,
        "insuranceHubUrl": "",
        "payerPhoneNumber": "",
        "showPhoneNumberAsAction": false,
        "showPhoneNumberAsTextOnly": false,
        "showInsuranceSummaryMessage": false,
        "deductible": {
          "type": "",
          "network": "",
          "name": "",
          "accountBucket": {
            "isLimit": false,
            "type": "",
            "totalAmount": "",
            "usedAmount": "",
            "remainingAmount": "",
            "usedRatio": 0,
            "isTotalZero": false,
            "rollPeriodEndDate": "",
            "rollPeriod": "",
            "numberOfPeriods": 0,
            "usedOnPrevLevel": ""
          },
          "patientBucket": {
            "isLimit": false,
            "type": "",
            "totalAmount": "",
            "usedAmount": "",
            "remainingAmount": "",
            "usedRatio": 0,
            "isTotalZero": false,
            "rollPeriodEndDate": "",
            "rollPeriod": "",
            "numberOfPeriods": 0,
            "usedOnPrevLevel": ""
          }
        },
        "moop": {
          "type": "",
          "network": "",
          "name": "",
          "accountBucket": {
            "isLimit": false,
            "type": "",
            "totalAmount": "",
            "usedAmount": "",
            "remainingAmount": "",
            "usedRatio": 0,
            "isTotalZero": false,
            "rollPeriodEndDate": "",
            "rollPeriod": "",
            "numberOfPeriods": 0,
            "usedOnPrevLevel": ""
          },
          "patientBucket": {
            "isLimit": false,
            "type": "",
            "totalAmount": "",
            "usedAmount": "",
            "remainingAmount": "",
            "usedRatio": 0,
            "isTotalZero": false,
            "rollPeriodEndDate": "",
            "rollPeriod": "",
            "numberOfPeriods": 0,
            "usedOnPrevLevel": ""
          }
        },
        "insuranceLimit": {
          "type": "",
          "network": "",
          "name": "",
          "accountBucket": {
            "isLimit": false,
            "type": "",
            "totalAmount": "",
            "usedAmount": "",
            "remainingAmount": "",
            "usedRatio": 0,
            "isTotalZero": false,
            "rollPeriodEndDate": "",
            "rollPeriod": "",
            "numberOfPeriods": 0,
            "usedOnPrevLevel": ""
          },
          "patientBucket": {
            "isLimit": false,
            "type": "",
            "totalAmount": "",
            "usedAmount": "",
            "remainingAmount": "",
            "usedRatio": 0,
            "isTotalZero": false,
            "rollPeriodEndDate": "",
            "rollPeriod": "",
            "numberOfPeriods": 0,
            "usedOnPrevLevel": ""
          }
        }
      }
    },
    {
      "path": "/Billing/Details?ID=WP-BILLING-001&Context=WP-BILLING-CTX-001",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n  <title>MyChart - Billing Details</title>\n  <style>\n* { margin: 0; padding: 0; box-sizing: border-box; }\nbody { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, sans-serif; background: #f0f2f5; color: #1a1a2e; }\na { color: #1a6fa5; text-decoration: none; }\na:hover { text-decoration: underline; }\n\n/* Header */\n.mc-header { background: #1a5276; color: #fff; height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; position: fixed; top: 0; left: 0; right: 0; z-index: 100; }\n.mc-header .logo { font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }\n.mc-header .logo span { color: #5dade2; }\n.mc-header .user-info { display: flex; align-items: center; gap: 16px; font-size: 14px; }\n.mc-header .user-info a { color: #aed6f1; }\n.mc-header .user-info a:hover { color: #fff; }\n\n/* Layout */\n.mc-layout { display: flex; margin-top: 56px; min-height: calc(100vh - 56px); }\n\n/* Sidebar */\n.mc-sidebar { width: 240px; background: #fff; border-right: 1px solid #dde; padding: 16px 0; position: fixed; top: 56px; bottom: 0; overflow-y: auto; }\n.mc-sidebar .nav-group { margin-bottom: 8px; }\n.mc-sidebar .nav-group-title { font-size: 11px; font-weight: 600; text-transform: uppercase; color: #888; padding: 8px 20px 4px; letter-spacing: 0.5px; }\n.mc-sidebar a { display: flex; align-items: center; gap: 10px; padding: 8px 20px; font-size: 14px; color: #333; transition: background 0.15s; }\n.mc-sidebar a:hover { background: #e8f4fd; text-decoration: none; }\n.mc-sidebar a.active { background: #d4eaf7; color: #1a5276; font-weight: 600; border-right: 3px solid #1a5276; }\n.mc-sidebar .nav-icon { width: 18px; text-align: center; font-size: 15px; }\n\n/* Main content */\n.mc-main { margin-left: 240px; flex: 1; padding: 24px 32px; min-width: 0; }\n.mc-main h1 { font-size: 24px; font-weight: 600; margin-bottom: 20px; color: #1a1a2e; }\n.mc-main h2 { font-size: 18px; font-weight: 600; margin: 20px 0 12px; color: #333; }\n\n/* Cards */\n.card { background: #fff; border-radius: 8px; border: 1px solid #e0e0e0; padding: 16px 20px; margin-bottom: 12px; }\n.card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.06); }\n.card h3 { font-size: 16px; font-weight: 600; margin-bottom: 6px; }\n.card .meta { font-size: 13px; color: #666; margin-top: 4px; }\n.card .detail { font-size: 14px; color: #444; margin-top: 4px; }\n\n/* Grid cards */\n.card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; margin-bottom: 20px; }\n.card-grid .card { margin-bottom: 0; }\n\n/* Dashboard cards */\n.dash-card { background: #fff; border-radius: 8px; border: 1px solid #e0e0e0; padding: 20px; text-align: center; }\n.dash-card .dash-icon { font-size: 32px; margin-bottom: 8px; }\n.dash-card .dash-value { font-size: 24px; font-weight: 700; color: #1a5276; }\n.dash-card .dash-label { font-size: 13px; color: #666; margin-top: 4px; }\n\n/* Badges */\n.badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 600; }\n.badge-red { background: #fde8e8; color: #c0392b; }\n.badge-yellow { background: #fef9e7; color: #b7950b; }\n.badge-green { background: #e8f8f5; color: #1e8449; }\n.badge-blue { background: #d4eaf7; color: #1a5276; }\n.badge-gray { background: #eee; color: #666; }\n\n/* Tables */\ntable { width: 100%; border-collapse: collapse; background: #fff; border-radius: 8px; overflow: hidden; border: 1px solid #e0e0e0; margin-bottom: 16px; }\nth { background: #f7f8fa; text-align: left; padding: 10px 16px; font-size: 13px; font-weight: 600; color: #555; border-bottom: 2px solid #e0e0e0; }\ntd { padding: 10px 16px; font-size: 14px; border-bottom: 1px solid #f0f0f0; }\ntr:last-child td { border-bottom: none; }\ntr:hover td { background: #fafbfc; 
… (truncated; 46373 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (6812 chars)</summary>

## accounts (2)

### accounts 1

- **guarantorNumber**: 742
- **patientName**: Homer Simpson
- **coverageName**: Springfield Nuclear Power Plant Employee Health Plan (PPO)
- **payerName**: Springfield Mutual Health
- **lastUpdatedText**: Last updated 1/15/2026
- **helpText**: These amounts come from your insurer and may not include your most recent visits.
- **coverageId**: WP-COVERAGE-SNPP-1
- **benefitsPatientId**: WP-BENEFITS-PAT-001
- **queryKey**: WP-BENEFITS-QUERY-001
- **noCoverageAvailable**: false
- **hasAmbiguousCoverages**: false
- **hasRTEUpdateInProgress**: false
- **canAccessInsuranceHub**: true
- **canAccessInsuranceSummary**: true
- **canAccessCustomerService**: true
- **canAccessAnyLinks**: true
- **insuranceHubUrl**: /insurance-hub
- **payerPhoneNumber**: 555-0100

#### deductible

- **type**: Deductible
- **network**: In Network
- **name**: In-network deductible

##### accountBucket

- **isLimit**: false
- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **totalAmountNumber**: (none)
- **usedAmountNumber**: (none)
- **remainingAmountNumber**: (none)
- **usedRatio**: 0
- **isTotalZero**: false
- **rollPeriodEndDate**: (empty)
- **rollPeriod**: 0
- **numberOfPeriods**: 0
- **usedOnPrevLevel**: (empty)

##### patientBucket

- **isLimit**: true
- **type**: Family
- **totalAmount**: $2,000.00
- **usedAmount**: $1,240.00
- **remainingAmount**: $760.00
- **totalAmountNumber**: 2000
- **usedAmountNumber**: 1240
- **remainingAmountNumber**: 760
- **usedRatio**: 0.62
- **isTotalZero**: false
- **rollPeriodEndDate**: 12/31/2026
- **rollPeriod**: ConYear
- **numberOfPeriods**: 1
- **usedOnPrevLevel**: (empty)

#### moop

- **type**: MOOP
- **network**: In Network
- **name**: In-network out-of-pocket maximum

##### accountBucket

- **isLimit**: false
- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **totalAmountNumber**: (none)
- **usedAmountNumber**: (none)
- **remainingAmountNumber**: (none)
- **usedRatio**: 0
- **isTotalZero**: false
- **rollPeriodEndDate**: (empty)
- **rollPeriod**: 0
- **numberOfPeriods**: 0
- **usedOnPrevLevel**: (empty)

##### patientBucket

- **isLimit**: true
- **type**: Family
- **totalAmount**: $6,000.00
- **usedAmount**: $1,240.00
- **remainingAmount**: $4,760.00
- **totalAmountNumber**: 6000
- **usedAmountNumber**: 1240
- **remainingAmountNumber**: 4760
- **usedRatio**: 0.2067
- **isTotalZero**: false
- **rollPeriodEndDate**: 12/31/2026
- **rollPeriod**: ConYear
- **numberOfPeriods**: 1
- **usedOnPrevLevel**: (empty)

#### insuranceLimit

- **type**: Limit
- **network**: In Network
- **name**: In-network benefit limit

##### accountBucket

- **isLimit**: false
- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **totalAmountNumber**: (none)
- **usedAmountNumber**: (none)
- **remainingAmountNumber**: (none)
- **usedRatio**: 0
- **isTotalZero**: false
- **rollPeriodEndDate**: (empty)
- **rollPeriod**: 0
- **numberOfPeriods**: 0
- **usedOnPrevLevel**: (empty)

##### patientBucket

- **isLimit**: false
- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **totalAmountNumber**: (none)
- **usedAmountNumber**: (none)
- **remainingAmountNumber**: (none)
- **usedRatio**: 0
- **isTotalZero**: false
- **rollPeriodEndDate**: (empty)
- **rollPeriod**: 0
- **numberOfPeriods**: 0
- **usedOnPrevLevel**: (empty)

### accounts 2

- **guarantorNumber**: 743
- **patientName**: Homer Simpson
- **coverageName**: (empty)
- **payerName**: (empty)
- **lastUpdatedText**: (empty)
- **helpText**: (empty)
- **coverageId**: (empty)
- **benefitsPatientId**: (empty)
- **queryKey**: (empty)
- **noCoverageAvailable**: true
- **hasAmbiguousCoverages**: false
- **hasRTEUpdateInProgress**: false
- **canAccessInsuranceHub**: false
- **canAccessInsuranceSummary**: false
- **canAccessCustomerService**: false
- **canAccessAnyLinks**: false
- **insuranceHubUrl**: (empty)
- **payerPhoneNumber**: (empty)

#### deductible

- **type**: (empty)
- **network**: (empty)
- **name**: (empty)

##### accountBucket

- **isLimit**: false
- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **totalAmountNumber**: (none)
- **usedAmountNumber**: (none)
- **remainingAmountNumber**: (none)
- **usedRatio**: 0
- **isTotalZero**: false
- **rollPeriodEndDate**: (empty)
- **rollPeriod**: (empty)
- **numberOfPeriods**: 0
- **usedOnPrevLevel**: (empty)

##### patientBucket

- **isLimit**: false
- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **totalAmountNumber**: (none)
- **usedAmountNumber**: (none)
- **remainingAmountNumber**: (none)
- **usedRatio**: 0
- **isTotalZero**: false
- **rollPeriodEndDate**: (empty)
- **rollPeriod**: (empty)
- **numberOfPeriods**: 0
- **usedOnPrevLevel**: (empty)

#### moop

- **type**: (empty)
- **network**: (empty)
- **name**: (empty)

##### accountBucket

- **isLimit**: false
- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **totalAmountNumber**: (none)
- **usedAmountNumber**: (none)
- **remainingAmountNumber**: (none)
- **usedRatio**: 0
- **isTotalZero**: false
- **rollPeriodEndDate**: (empty)
- **rollPeriod**: (empty)
- **numberOfPeriods**: 0
- **usedOnPrevLevel**: (empty)

##### patientBucket

- **isLimit**: false
- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **totalAmountNumber**: (none)
- **usedAmountNumber**: (none)
- **remainingAmountNumber**: (none)
- **usedRatio**: 0
- **isTotalZero**: false
- **rollPeriodEndDate**: (empty)
- **rollPeriod**: (empty)
- **numberOfPeriods**: 0
- **usedOnPrevLevel**: (empty)

#### insuranceLimit

- **type**: (empty)
- **network**: (empty)
- **name**: (empty)

##### accountBucket

- **isLimit**: false
- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **totalAmountNumber**: (none)
- **usedAmountNumber**: (none)
- **remainingAmountNumber**: (none)
- **usedRatio**: 0
- **isTotalZero**: false
- **rollPeriodEndDate**: (empty)
- **rollPeriod**: (empty)
- **numberOfPeriods**: 0
- **usedOnPrevLevel**: (empty)

##### patientBucket

- **isLimit**: false
- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **totalAmountNumber**: (none)
- **usedAmountNumber**: (none)
- **remainingAmountNumber**: (none)
- **usedRatio**: 0
- **isTotalZero**: false
- **rollPeriodEndDate**: (empty)
- **rollPeriod**: (empty)
- **numberOfPeriods**: 0
- **usedOnPrevLevel**: (empty)

- **hasNoBenefits**: false
- **unavailable**: (none)

</details>

<details>
<summary><code>mode: concise</code> (2890 chars)</summary>

## accounts (2)

### accounts 1

- **guarantorNumber**: 742
- **patientName**: Homer Simpson
- **payerName**: Springfield Mutual Health
- **coverageName**: Springfield Nuclear Power Plant Employee Health Plan (PPO)
- **lastUpdatedText**: Last updated 1/15/2026
- **noCoverageAvailable**: false

#### deductible

- **name**: In-network deductible
- **network**: In Network

##### accountBucket

- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **rollPeriodEndDate**: (empty)

##### patientBucket

- **type**: Family
- **totalAmount**: $2,000.00
- **usedAmount**: $1,240.00
- **remainingAmount**: $760.00
- **rollPeriodEndDate**: 12/31/2026

#### moop

- **name**: In-network out-of-pocket maximum
- **network**: In Network

##### accountBucket

- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **rollPeriodEndDate**: (empty)

##### patientBucket

- **type**: Family
- **totalAmount**: $6,000.00
- **usedAmount**: $1,240.00
- **remainingAmount**: $4,760.00
- **rollPeriodEndDate**: 12/31/2026

#### insuranceLimit

- **name**: In-network benefit limit
- **network**: In Network

##### accountBucket

- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **rollPeriodEndDate**: (empty)

##### patientBucket

- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **rollPeriodEndDate**: (empty)

### accounts 2

- **guarantorNumber**: 743
- **patientName**: Homer Simpson
- **payerName**: (empty)
- **coverageName**: (empty)
- **lastUpdatedText**: (empty)
- **noCoverageAvailable**: true

#### deductible

- **name**: (empty)
- **network**: (empty)

##### accountBucket

- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **rollPeriodEndDate**: (empty)

##### patientBucket

- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **rollPeriodEndDate**: (empty)

#### moop

- **name**: (empty)
- **network**: (empty)

##### accountBucket

- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **rollPeriodEndDate**: (empty)

##### patientBucket

- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **rollPeriodEndDate**: (empty)

#### insuranceLimit

- **name**: (empty)
- **network**: (empty)

##### accountBucket

- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **rollPeriodEndDate**: (empty)

##### patientBucket

- **type**: (empty)
- **totalAmount**: (empty)
- **usedAmount**: (empty)
- **remainingAmount**: (empty)
- **rollPeriodEndDate**: (empty)

- **hasNoBenefits**: false
- **unavailable**: (none)

</details>

<details>
<summary><code>mode: json</code> (5175 chars)</summary>

```json
{
  "accounts": [
    {
      "guarantorNumber": "742",
      "patientName": "Homer Simpson",
      "coverageName": "Springfield Nuclear Power Plant Employee Health Plan (PPO)",
      "payerName": "Springfield Mutual Health",
      "lastUpdatedText": "Last updated 1/15/2026",
      "helpText": "These amounts come from your insurer and may not include your most recent visits.",
      "coverageId": "WP-COVERAGE-SNPP-1",
      "benefitsPatientId": "WP-BENEFITS-PAT-001",
      "queryKey": "WP-BENEFITS-QUERY-001",
      "noCoverageAvailable": false,
      "hasAmbiguousCoverages": false,
      "hasRTEUpdateInProgress": false,
      "canAccessInsuranceHub": true,
      "canAccessInsuranceSummary": true,
      "canAccessCustomerService": true,
      "canAccessAnyLinks": true,
      "insuranceHubUrl": "/insurance-hub",
      "payerPhoneNumber": "555-0100",
      "deductible": {
        "type": "Deductible",
        "network": "In Network",
        "name": "In-network deductible",
        "accountBucket": {
          "isLimit": false,
          "type": "",
          "totalAmount": "",
          "usedAmount": "",
          "remainingAmount": "",
          "totalAmountNumber": null,
          "usedAmountNumber": null,
          "remainingAmountNumber": null,
          "usedRatio": 0,
          "isTotalZero": false,
          "rollPeriodEndDate": "",
          "rollPeriod": "0",
          "numberOfPeriods": 0,
          "usedOnPrevLevel": ""
        },
        "patientBucket": {
          "isLimit": true,
          "type": "Family",
          "totalAmount": "$2,000.00",
          "usedAmount": "$1,240.00",
          "remainingAmount": "$760.00",
          "totalAmountNumber": 2000,
          "usedAmountNumber": 1240,
          "remainingAmountNumber": 760,
          "usedRatio": 0.62,
          "isTotalZero": false,
          "rollPeriodEndDate": "12/31/2026",
          "rollPeriod": "ConYear",
          "numberOfPeriods": 1,
          "usedOnPrevLevel": ""
        }
      },
      "moop": {
        "type": "MOOP",
        "network": "In Network",
        "name": "In-network out-of-pocket maximum",
        "accountBucket": {
          "isLimit": false,
          "type": "",
          "totalAmount": "",
          "usedAmount": "",
          "remainingAmount": "",
          "totalAmountNumber": null,
          "usedAmountNumber": null,
          "remainingAmountNumber": null,
          "usedRatio": 0,
          "isTotalZero": false,
          "rollPeriodEndDate": "",
          "rollPeriod": "0",
          "numberOfPeriods": 0,
          "usedOnPrevLevel": ""
        },
        "patientBucket": {
          "isLimit": true,
          "type": "Family",
          "totalAmount": "$6,000.00",
          "usedAmount": "$1,240.00",
          "remainingAmount": "$4,760.00",
          "totalAmountNumber": 6000,
          "usedAmountNumber": 1240,
          "remainingAmountNumber": 4760,
          "usedRatio": 0.2067,
          "isTotalZero": false,
          "rollPeriodEndDate": "12/31/2026",
          "rollPeriod": "ConYear",
          "numberOfPeriods": 1,
          "usedOnPrevLevel": ""
        }
      },
      "insuranceLimit": {
        "type": "Limit",
        "network": "In Network",
        "name": "In-network benefit limit",
        "accountBucket": {
          "isLimit": false,
          "type": "",
          "totalAmount": "",
          "usedAmount": "",
          "remainingAmount": "",
          "totalAmountNumber": null,
          "usedAmountNumber": null,
          "remainingAmountNumber": null,
          "usedRatio": 0,
          "isTotalZero": false,
          "rollPeriodEndDate": "",
          "rollPeriod": "0",
          "numberOfPeriods": 0,
          "usedOnPrevLevel": ""
        },
        "patientBucket": {
          "isLimit": false,
          "type": "",
          "totalAmount": "",
          "usedAmount": "",
          "remainingAmount": "",
          "totalAmountNumber": null,
          "usedAmountNumber": null,
          "remainingAmountNumber": null,
          "usedRatio": 0,
          "isTotalZero": false,
          "rollPeriodEndDate": "",
          "rollPeriod": "0",
          "numberOfPeriods": 0,
          "usedOnPrevLevel": ""
        }
      }
    },
    {
      "guarantorNumber": "743",
      "patientName": "Homer Simpson",
      "coverageName": "",
      "payerName": "",
      "lastUpdatedText": "",
      "helpText": "",
      "coverageId": "",
      "benefitsPatientId": "",
      "queryKey": "",
      "noCoverageAvailable": true,
      "hasAmbiguousCoverages": false,
      "hasRTEUpdateInProgress": false,
      "canAccessInsuranceHub": false,
      "canAccessInsuranceSummary": false,
      "canAccessCustomerService": false,
      "canAccessAnyLinks": false,
      "insuranceHubUrl": "",
      "payerPhoneNumber": "",
      "deductible": {
        "type": "",
        "network": "",
        "name": "",
        "accountBucket": {
          "isLimit": false,
          "type": "",
          "totalAmount": "",
          "usedAmount": "",
          "remainingAmount": "",
          "totalAmountNumber": null,
          "usedAmountNumber": null,
          "remainingAmountNumber": null,
          "usedRatio": 0,
          "isTotalZero": false,
          "rollPeriodEndDate": "",
          "rollPeriod": "",
          "numberOfPeriods": 0,
          "usedOnPrevLevel": ""
        },
        "patientBucket": {
          "isLimit": false,
          "type": "",
          "totalAmount": "",
          "usedAmount": "",
          "remainingAmount": "",
          "totalAmountNumber": null,
          "usedAmountNumber": null,
          "remainingAmountNumber": null,
          "usedRatio": 0,
          "isTotalZero": false,
          "rollPeriodEndDate": "",
          "rollPeriod": "",
          "numberOfPeriods": 0,
          "usedOnPrevLevel": ""
        }
      },
      "moop": {
        "type": "",
        "network": "",
        "name": "",
        "accountBucket": {
          "isLimit": false,
          "type": "",
          "totalAmount": "",
          "usedAmount": "",
          "remainingAmount": "",
          "totalAmountNumber": null,
          "usedAmountNumber": null,
          "remainingAmountNumber": null,
          "usedRatio": 0,
          "isTotalZero": false,
          "rollPeriodEndDate": "",
          "rollPeriod": "",
          "numberOfPeriods": 0,
          "usedOnPrevLevel": ""
        },
        "patientBucket": {
          "isLimit": false,
          "type": "",
          "totalAmount": "",
          "usedAmount": "",
          "remainingAmount": "",
          "totalAmountNumber": null,
          "usedAmountNumber": null,
          "remainingAmountNumber": null,
          "usedRatio": 0,
          "isTotalZero": false,
          "rollPeriodEndDate": "",
          "rollPeriod": "",
          "numberOfPeriods": 0,
          "usedOnPrevLevel": ""
        }
      },
      "insuranceLimit": {
        "type": "",
        "network": "",
        "name": "",
        "accountBucket": {
          "isLimit": false,
          "type": "",
          "totalAmount": "",
          "usedAmount": "",
          "remainingAmount": "",
          "totalAmountNumber": null,
          "usedAmountNumber": null,
          "remainingAmountNumber": null,
          "usedRatio": 0,
          "isTotalZero": false,
          "rollPeriodEndDate": "",
          "rollPeriod": "",
          "numberOfPeriods": 0,
          "usedOnPrevLevel": ""
        },
        "patientBucket": {
          "isLimit": false,
          "type": "",
          "totalAmount": "",
          "usedAmount": "",
          "remainingAmount": "",
          "totalAmountNumber": null,
          "usedAmountNumber": null,
          "remainingAmountNumber": null,
          "usedRatio": 0,
          "isTotalZero": false,
          "rollPeriodEndDate": "",
          "rollPeriod": "",
          "numberOfPeriods": 0,
          "usedOnPrevLevel": ""
        }
      }
    }
  ],
  "hasNoBenefits": false,
  "unavailable": []
}
```

</details>

---

### `get_insurance_payers`

The insurance payers this organization's MyChart offers when adding a coverage — the organization's configured payer catalogue, the same for every patient on the instance. Not the patient's own coverage (that is get_insurance) and not an in-network guarantee.

<details>
<summary><code>mode: raw</code> (1613 chars)</summary>

```json
{
  "Payors": [
    {
      "Fields": {
        "MemberId": 2,
        "SubscriberDateOfBirth": 1,
        "SubscriberFirstName": 2,
        "SubscriberId": 1,
        "SubscriberLastName": 2
      },
      "SampleCardImages": [],
      "CanUpload": true,
      "IsNonConfiguredPayer": false,
      "SortKey": null,
      "ID": "WP-24Q7mK2vX9cL4nR8tB1wZ5yP3-3D-3D-24hG6jD0sF7aM2kN9pV4rT8uW1xC3eY5bL7q-3D",
      "Name": "Springfield Mutual Health",
      "NameUTF8": null
    },
    {
      "Fields": {
        "MemberId": 2,
        "SubscriberDateOfBirth": 1,
        "SubscriberFirstName": 2,
        "SubscriberId": 1,
        "SubscriberLastName": 2
      },
      "SampleCardImages": [],
      "CanUpload": true,
      "IsNonConfiguredPayer": false,
      "SortKey": null,
      "ID": "WP-24Z3nW8bK1vT6yC9mQ2xL5pR7-3D-3D-24sD4fH0jG8aN3kM6pB1rV9uX2wE5cY7tL0q-3D",
      "Name": "Springfield Mutual Health - Medicare Advantage",
      "NameUTF8": null
    },
    {
      "Fields": {
        "GroupNumber": 1,
        "MemberId": 2,
        "SubscriberDateOfBirth": 1,
        "SubscriberFirstName": 2,
        "SubscriberId": 1,
        "SubscriberLastName": 2
      },
      "SampleCardImages": [],
      "CanUpload": true,
      "IsNonConfiguredPayer": false,
      "SortKey": null,
      "ID": "WP-24L5pR9cX2vB7nK4mT1wQ8yZ3-3D-3D-24aF6hJ0gD9sM4kN7pV2rB5uW8xC1eY3tL6q-3D",
      "Name": "Shelbyville Blue Cross",
      "NameUTF8": null
    },
    {
      "Fields": {
        "MemberId": 2
      },
      "SampleCardImages": [],
      "CanUpload": true,
      "IsNonConfiguredPayer": false,
      "SortKey": null,
      "ID": "WP-24B8yT3nQ6vK1cX9mR4wL7pZ2-3D-3D-24jH5gF0dS8aM3kN6pV1rB4uW7xC0eY2tL5q-3D",
      "Name": "Medicare",
      "NameUTF8": null
    },
    {
      "Fields": {
        "MemberId": 2,
        "SubscriberDateOfBirth": 1,
        "SubscriberFirstName": 2,
        "SubscriberId": 1,
        "SubscriberLastName": 2
      },
      "SampleCardImages": [],
      "CanUpload": true,
      "IsNonConfiguredPayer": false,
      "SortKey": null,
      "ID": "WP-24X2vB6nK9cQ4mT7wR1yL8pZ5-3D-3D-24dS3fH0gJ7aM2kN5pV8rB1uW4xC9eY6tL3q-3D",
      "Name": "Globex Corporation Employee Health Plan",
      "NameUTF8": null
    }
  ]
}
```

</details>

<details>
<summary><code>mode: standard</code> (2213 chars)</summary>

## Payors (5)

### Payors 1

- **ID**: WP-24Q7mK2vX9cL4nR8tB1wZ5yP3-3D-3D-24hG6jD0sF7aM2kN9pV4rT8uW1xC3eY5bL7q-3D
- **Name**: Springfield Mutual Health

#### Fields

- **MemberId**: 2
- **SubscriberDateOfBirth**: 1
- **SubscriberFirstName**: 2
- **SubscriberId**: 1
- **SubscriberLastName**: 2
- **requiredFields**: MemberId, SubscriberFirstName, SubscriberLastName
- **optionalFields**: SubscriberDateOfBirth, SubscriberId
- **CanUpload**: true
- **IsNonConfiguredPayer**: false

### Payors 2

- **ID**: WP-24Z3nW8bK1vT6yC9mQ2xL5pR7-3D-3D-24sD4fH0jG8aN3kM6pB1rV9uX2wE5cY7tL0q-3D
- **Name**: Springfield Mutual Health - Medicare Advantage

#### Fields

- **MemberId**: 2
- **SubscriberDateOfBirth**: 1
- **SubscriberFirstName**: 2
- **SubscriberId**: 1
- **SubscriberLastName**: 2
- **requiredFields**: MemberId, SubscriberFirstName, SubscriberLastName
- **optionalFields**: SubscriberDateOfBirth, SubscriberId
- **CanUpload**: true
- **IsNonConfiguredPayer**: false

### Payors 3

- **ID**: WP-24L5pR9cX2vB7nK4mT1wQ8yZ3-3D-3D-24aF6hJ0gD9sM4kN7pV2rB5uW8xC1eY3tL6q-3D
- **Name**: Shelbyville Blue Cross

#### Fields

- **GroupNumber**: 1
- **MemberId**: 2
- **SubscriberDateOfBirth**: 1
- **SubscriberFirstName**: 2
- **SubscriberId**: 1
- **SubscriberLastName**: 2
- **requiredFields**: MemberId, SubscriberFirstName, SubscriberLastName
- **optionalFields**: GroupNumber, SubscriberDateOfBirth, SubscriberId
- **CanUpload**: true
- **IsNonConfiguredPayer**: false

### Payors 4

- **ID**: WP-24B8yT3nQ6vK1cX9mR4wL7pZ2-3D-3D-24jH5gF0dS8aM3kN6pV1rB4uW7xC0eY2tL5q-3D
- **Name**: Medicare

#### Fields

- **MemberId**: 2
- **requiredFields**: MemberId
- **optionalFields**: (none)
- **CanUpload**: true
- **IsNonConfiguredPayer**: false

### Payors 5

- **ID**: WP-24X2vB6nK9cQ4mT7wR1yL8pZ5-3D-3D-24dS3fH0gJ7aM2kN5pV8rB1uW4xC9eY6tL3q-3D
- **Name**: Globex Corporation Employee Health Plan

#### Fields

- **MemberId**: 2
- **SubscriberDateOfBirth**: 1
- **SubscriberFirstName**: 2
- **SubscriberId**: 1
- **SubscriberLastName**: 2
- **requiredFields**: MemberId, SubscriberFirstName, SubscriberLastName
- **optionalFields**: SubscriberDateOfBirth, SubscriberId
- **CanUpload**: true
- **IsNonConfiguredPayer**: false

</details>

<details>
<summary><code>mode: concise</code> (502 chars)</summary>

## Payors (5)

| Name | requiredFields | IsNonConfiguredPayer |
| - | - | - |
| Springfield Mutual Health | MemberId, SubscriberFirstName, SubscriberLastName | false |
| Springfield Mutual Health - Medicare Advantage | MemberId, SubscriberFirstName, SubscriberLastName | false |
| Shelbyville Blue Cross | MemberId, SubscriberFirstName, SubscriberLastName | false |
| Medicare | MemberId | false |
| Globex Corporation Employee Health Plan | MemberId, SubscriberFirstName, SubscriberLastName | false |

</details>

<details>
<summary><code>mode: json</code> (1936 chars)</summary>

```json
{
  "Payors": [
    {
      "ID": "WP-24Q7mK2vX9cL4nR8tB1wZ5yP3-3D-3D-24hG6jD0sF7aM2kN9pV4rT8uW1xC3eY5bL7q-3D",
      "Name": "Springfield Mutual Health",
      "Fields": {
        "MemberId": 2,
        "SubscriberDateOfBirth": 1,
        "SubscriberFirstName": 2,
        "SubscriberId": 1,
        "SubscriberLastName": 2
      },
      "requiredFields": [
        "MemberId",
        "SubscriberFirstName",
        "SubscriberLastName"
      ],
      "optionalFields": [
        "SubscriberDateOfBirth",
        "SubscriberId"
      ],
      "CanUpload": true,
      "IsNonConfiguredPayer": false
    },
    {
      "ID": "WP-24Z3nW8bK1vT6yC9mQ2xL5pR7-3D-3D-24sD4fH0jG8aN3kM6pB1rV9uX2wE5cY7tL0q-3D",
      "Name": "Springfield Mutual Health - Medicare Advantage",
      "Fields": {
        "MemberId": 2,
        "SubscriberDateOfBirth": 1,
        "SubscriberFirstName": 2,
        "SubscriberId": 1,
        "SubscriberLastName": 2
      },
      "requiredFields": [
        "MemberId",
        "SubscriberFirstName",
        "SubscriberLastName"
      ],
      "optionalFields": [
        "SubscriberDateOfBirth",
        "SubscriberId"
      ],
      "CanUpload": true,
      "IsNonConfiguredPayer": false
    },
    {
      "ID": "WP-24L5pR9cX2vB7nK4mT1wQ8yZ3-3D-3D-24aF6hJ0gD9sM4kN7pV2rB5uW8xC1eY3tL6q-3D",
      "Name": "Shelbyville Blue Cross",
      "Fields": {
        "GroupNumber": 1,
        "MemberId": 2,
        "SubscriberDateOfBirth": 1,
        "SubscriberFirstName": 2,
        "SubscriberId": 1,
        "SubscriberLastName": 2
      },
      "requiredFields": [
        "MemberId",
        "SubscriberFirstName",
        "SubscriberLastName"
      ],
      "optionalFields": [
        "GroupNumber",
        "SubscriberDateOfBirth",
        "SubscriberId"
      ],
      "CanUpload": true,
      "IsNonConfiguredPayer": false
    },
    {
      "ID": "WP-24B8yT3nQ6vK1cX9mR4wL7pZ2-3D-3D-24jH5gF0dS8aM3kN6pV1rB4uW7xC0eY2tL5q-3D",
      "Name": "Medicare",
      "Fields": {
        "MemberId": 2
      },
      "requiredFields": [
        "MemberId"
      ],
      "optionalFields": [],
      "CanUpload": true,
      "IsNonConfiguredPayer": false
    },
    {
      "ID": "WP-24X2vB6nK9cQ4mT7wR1yL8pZ5-3D-3D-24dS3fH0gJ7aM2kN5pV8rB1uW4xC9eY6tL3q-3D",
      "Name": "Globex Corporation Employee Health Plan",
      "Fields": {
        "MemberId": 2,
        "SubscriberDateOfBirth": 1,
        "SubscriberFirstName": 2,
        "SubscriberId": 1,
        "SubscriberLastName": 2
      },
      "requiredFields": [
        "MemberId",
        "SubscriberFirstName",
        "SubscriberLastName"
      ],
      "optionalFields": [
        "SubscriberDateOfBirth",
        "SubscriberId"
      ],
      "CanUpload": true,
      "IsNonConfiguredPayer": false
    }
  ]
}
```

</details>

---

### `get_care_team`

Providers on the care team, including outside providers, each with their role, specialty and NPI.

<details>
<summary><code>mode: raw</code> (25061 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/Providers/GetProviderBioPrivate",
      "method": "POST",
      "requestBody": {
        "id": "PROV-HIBBERT"
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "name": "Julius Hibbert, MD",
        "photoUrl": "/MyChart/Content/Photos/julius-hibbert.jpg",
        "staticPhotoUrl": "",
        "bioPath": "/MyChart/app/providers/details?id=PROV-HIBBERT",
        "bioSlug": "julius-hibbert",
        "bioId": "PROV-HIBBERT-BIO",
        "nameLastFirst": "Hibbert, Julius, MD",
        "providerPatientRelation": 1,
        "gender": "Male",
        "race": [],
        "ethnicity": [],
        "credentials": "MD",
        "languages": [],
        "clinicalInterests": [],
        "specialtyIds": [
          "17"
        ],
        "locations": [
          {
            "id": "LOC-IM-1",
            "recordType": 1,
            "name": "Springfield General Hospital Internal Medicine",
            "address": [
              "742 Evergreen Terrace",
              "Springfield, IL 62701"
            ],
            "discreteAddress": {
              "streetAddress": [
                "742 Evergreen Terrace"
              ],
              "city": "Springfield",
              "state": "IL",
              "stateName": "Illinois",
              "zip": "62701",
              "country": "USA"
            },
            "coordinates": {
              "latitude": 39.7817,
              "longitude": -89.6501
            },
            "phoneNumber": "555-555-0110",
            "accessRestrictions": [],
            "telehealthStyles": [],
            "isInNetwork": true,
            "seesNewPatients": "",
            "bioSlug": "",
            "bioId": ""
          }
        ],
        "aboutMe": "",
        "videos": [],
        "webPageUrl": "",
        "npi": "1000000004",
        "patientGroupsSeen": [],
        "seesNewPatients": "",
        "specialties": [
          "Internal Medicine"
        ],
        "standardFilterNames": [],
        "nrxFilterNames": [],
        "managedCareFilterName": "",
        "rating": {
          "ratingValue": 0,
          "ratingMaxValue": 0,
          "ratingCount": 0
        },
        "reviews": [],
        "educationEntries": [],
        "publications": [],
        "allPublicationsUrl": "",
        "affiliations": [],
        "keywords": [],
        "boardCertifications": [],
        "licenses": [
          {
            "state": "Illinois",
            "licenseNumber": "036-118220"
          }
        ],
        "hospitalAffiliations": [],
        "isInternal": true,
        "completedCulturalTraining": "",
        "specialtySearchTerms": [],
        "id": "PROV-HIBBERT-DETAILS"
      }
    },
    {
      "path": "/api/Providers/GetProviderBioPrivate",
      "method": "POST",
      "requestBody": {
        "id": "PROV-NICK"
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "name": "Nick Riviera, MD",
        "photoUrl": "/MyChart/Content/Photos/nick-riviera.jpg",
        "staticPhotoUrl": "",
        "bioPath": "/MyChart/app/providers/details?id=PROV-NICK",
        "bioSlug": "nick-riviera",
        "bioId": "PROV-NICK-BIO",
        "nameLastFirst": "Riviera, Nick, MD",
        "providerPatientRelation": 1,
        "gender": "Male",
        "race": [],
        "ethnicity": [],
        "credentials": "MD",
        "languages": [],
        "clinicalInterests": [],
        "specialtyIds": [
          "41"
        ],
        "locations": [
          {
            "id": "LOC-SURG-1",
            "recordType": 1,
            "name": "Springfield General Hospital Surgery",
            "address": [
              "742 Evergreen Terrace",
              "Springfield, IL 62701"
            ],
            "discreteAddress": {
              "streetAddress": [
                "742 Evergreen Terrace"
              ],
              "city": "Springfield",
              "state": "IL",
              "stateName": "Illinois",
              "zip": "62701",
              "country": "USA"
            },
            "coordinates": {
              "latitude": 39.7817,
              "longitude": -89.6501
            },
            "phoneNumber": "555-555-0120",
            "accessRestrictions": [],
            "telehealthStyles": [],
            "isInNetwork": true,
            "seesNewPatients": "",
            "bioSlug": "",
            "bioId": ""
          }
        ],
        "aboutMe": "",
        "videos": [],
        "webPageUrl": "",
        "npi": "1000000012",
        "patientGroupsSeen": [],
        "seesNewPatients": "",
        "specialties": [
          "General Surgery"
        ],
        "standardFilterNames": [],
        "nrxFilterNames": [],
        "managedCareFilterName": "",
        "rating": {
          "ratingValue": 0,
          "ratingMaxValue": 0,
          "ratingCount": 0
        },
        "reviews": [],
        "educationEntries": [],
        "publications": [],
        "allPublicationsUrl": "",
        "affiliations": [],
        "keywords": [],
        "boardCertifications": [],
        "licenses": [
          {
            "state": "Illinois",
            "licenseNumber": "036-004010"
          }
        ],
        "hospitalAffiliations": [],
        "isInternal": true,
        "completedCulturalTraining": "",
        "specialtySearchTerms": [],
        "id": "PROV-NICK-DETAILS"
      }
    },
    {
      "path": "/api/Providers/GetProviderBioPrivate",
      "method": "POST",
      "requestBody": {
        "id": "PROV-VELIMIROVIC"
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "name": "Dr. Velimirovic, MD",
        "photoUrl": "/MyChart/Content/Photos/velimirovic.jpg",
        "staticPhotoUrl": "",
        "bioPath": "/MyChart/app/providers/details?id=PROV-VELIMIROVIC",
        "bioSlug": "velimirovic",
        "bioId": "PROV-VELIMIROVIC-BIO",
        "nameLastFirst": "Velimirovic, MD",
        "providerPatientRelation": 1,
        "gender": "Male",
        "race": [],
        "ethnicity": [],
        "credentials": "MD",
        "languages": [],
        "clinicalInterests": [],
        "specialtyIds": [
          "44"
        ],
        "locations": [
          {
            "id": "LOC-SURG-2",
            "recordType": 1,
            "name": "Springfield General Hospital Cardiothoracic Surgery",
            "address": [
              "742 Evergreen Terrace",
              "Springfield, IL 62701"
            ],
            "discreteAddress": {
              "streetAddress": [
                "742 Evergreen Terrace"
              ],
              "city": "Springfield",
              "state": "IL",
              "stateName": "Illinois",
              "zip": "62701",
              "country": "USA"
            },
            "coordinates": {
              "latitude": 39.7817,
              "longitude": -89.6501
            },
            "phoneNumber": "555-555-0130",
            "accessRestrictions": [],
            "telehealthStyles": [],
            "isInNetwork": true,
            "seesNewPatients": "",
            "bioSlug": "",
            "bioId": ""
          }
        ],
        "aboutMe": "",
        "videos": [],
        "webPageUrl": "",
        "npi": "1000000020",
        "patientGroupsSeen": [],
        "seesNewPatients": "",
        "specialties": [
          "Cardiothoracic Surgery"
        ],
        "standardFilterNames": [],
        "nrxFilterNames": [],
        "managedCareFilterName": "",
        "rating": {
          "ratingValue": 0,
          "ratingMaxValue": 0,
          "ratingCount": 0
        },
        "reviews": [],
        "educationEntries": [],
        "publications": [],
        "allPublicationsUrl": "",
        "affiliations": [],
        "keywords": [],
        "boardCertifications": [],
        "licenses": [
          {
            "state": "Illinois",
            "licenseNumber": "036-077311"
          }
        ],
        "hospitalAffiliations": [],
        "isInternal": true,
        "completedCulturalTraining": "",
        "specialtySearchTerms": [],
        "id": "PROV-VELIMIROVIC-DETAILS"
      }
    },
    {
      "path": "/Clinical/CareTeam",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n  <title>MyChart - Care Team</title>\n  <style>\n* { margin: 0; padding: 0; box-sizing: border-box; }\nbody { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, sans-serif; background: #f0f2f5; color: #1a1a2e; }\na { color: #1a6fa5; text-decoration: none; }\na:hover { text-decoration: underline; }\n\n/* Header */\n.mc-header { background: #1a5276; color: #fff; height: 56px; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; position: fixed; top: 0; left: 0; right: 0; z-index: 100; }\n.mc-header .logo { font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }\n.mc-header .logo span { color: #5dade2; }\n.mc-header .user-info { display: flex; align-items: center; gap: 16px; font-size: 14px; }\n.mc-header .user-info a { color: #aed6f1; }\n.mc-header .user-info a:hover { color: #fff; }\n\n/* Layout */\n.mc-layout { display: flex; margin-top: 56px; min-height: calc(100vh - 56px); }\n\n/* Sidebar */\n.mc-sidebar { width: 240px; background: #fff; border-right: 1px solid #dde; padding: 16px 0; position: fixed; top: 56px; bottom: 0; overflow-y: auto; }\n.mc-sidebar .nav-group { margin-bottom: 8px; }\n.mc-sidebar .nav-group-title { font-size: 11px; font-weight: 600; text-transform: uppercase; color: #888; padding: 8px 20px 4px; letter-spacing: 0.5px; }\n.mc-sidebar a { display: flex; align-items: center; gap: 10px; padding: 8px 20px; font-size: 14px; color: #333; transition: background 0.15s; }\n.mc-sidebar a:hover { background: #e8f4fd; text-decoration: none; }\n.mc-sidebar a.active { background: #d4eaf7; color: #1a5276; font-weight: 600; border-right: 3px solid #1a5276; }\n.mc-sidebar .nav-icon { width: 18px; text-align: center; font-size: 15px; }\n\n/* Main content */\n.mc-main { margin-left: 240px; flex: 1; padding: 24px 32px; min-width: 0; }\n.mc-main h1 { font-size: 24px; font-weight: 600; margin-bottom: 20px; color: #1a1a2e; }\n.mc-main h2 { font-size: 18px; font-weight: 600; margin: 20px 0 12px; color: #333; }\n\n/* Cards */\n.card { background: #fff; border-radius: 8px; border: 1px solid #e0e0e0; padding: 16px 20px; margin-bottom: 12px; }\n.card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.06); }\n.card h3 { font-size: 16px; font-weight: 600; margin-bottom: 6px; }\n.card .meta { font-size: 13px; color: #666; margin-top: 4px; }\n.card .detail { font-size: 14px; color: #444; margin-top: 4px; }\n\n/* Grid cards */\n.card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; margin-bottom: 20px; }\n.card-grid .card { margin-bottom: 0; }\n\n/* Dashboard cards */\n.dash-card { background: #fff; border-radius: 8px; border: 1px solid #e0e0e0; padding: 20px; text-align: center; }\n.dash-card .dash-icon { font-size: 32px; margin-bottom: 8px; }\n.dash-card .dash-value { font-size: 24px; font-weight: 700; color: #1a5276; }\n.dash-card .dash-label { font-size: 13px; color: #666; margin-top: 4px; }\n\n/* Badges */\n.badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 600; }\n.badge-red { background: #fde8e8; color: #c0392b; }\n.badge-yellow { background: #fef9e7; color: #b7950b; }\n.badge-green { background: #e8f8f5; color: #1e8449; }\n.badge-blue { background: #d4eaf7; color: #1a5276; }\n.badge-gray { background: #eee; color: #666; }\n\n/* Tables */\ntable { width: 100%; border-collapse: collapse; background: #fff; border-radius: 8px; overflow: hidden; b
… (truncated; 18299 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (855 chars)</summary>

- **DescriptiveTitle**: Your Care Team
- **externalProvidersUnavailable**: false

## ProvidersList (5)

| Name | Relation | Specialty | IsExternal | fromExternalList | npi | ID | DepartmentID | CanMessage |
| - | - | - | - | - | - | - | - | - |
| Julius Hibbert, MD | Primary Care Provider | Internal Medicine | false | false | 1000000004 | PROV-HIBBERT | DEP-IM-1 | true |
| Nick Riviera, MD | Surgeon | General Surgery | false | false | 1000000012 | PROV-NICK | DEP-SURG-1 | false |
| Springfield Nuclear Power Plant Employee Health Plan | Payer | (empty) | false | false | (none) | PAYER-SNPP | (empty) | false |
| Dr. Velimirovic, MD | (none) | Cardiothoracic Surgery | false | false | 1000000020 | PROV-VELIMIROVIC | DEP-SURG-2 | true |
| Marvin Monroe, MD | Outside Provider | Psychiatry | true | true | (none) | PROV-EXT-MONROE | (empty) | false |

</details>

<details>
<summary><code>mode: concise</code> (599 chars)</summary>

- **externalProvidersUnavailable**: false

## ProvidersList (5)

| Name | Relation | Specialty | IsExternal | fromExternalList | npi |
| - | - | - | - | - | - |
| Julius Hibbert, MD | Primary Care Provider | Internal Medicine | false | false | 1000000004 |
| Nick Riviera, MD | Surgeon | General Surgery | false | false | 1000000012 |
| Springfield Nuclear Power Plant Employee Health Plan | Payer | (empty) | false | false | (none) |
| Dr. Velimirovic, MD | (none) | Cardiothoracic Surgery | false | false | 1000000020 |
| Marvin Monroe, MD | Outside Provider | Psychiatry | true | true | (none) |

</details>

<details>
<summary><code>mode: json</code> (1144 chars)</summary>

```json
{
  "DescriptiveTitle": "Your Care Team",
  "externalProvidersUnavailable": false,
  "ProvidersList": [
    {
      "Name": "Julius Hibbert, MD",
      "Relation": "Primary Care Provider",
      "Specialty": "Internal Medicine",
      "IsExternal": false,
      "fromExternalList": false,
      "npi": "1000000004",
      "ID": "PROV-HIBBERT",
      "DepartmentID": "DEP-IM-1",
      "CanMessage": true
    },
    {
      "Name": "Nick Riviera, MD",
      "Relation": "Surgeon",
      "Specialty": "General Surgery",
      "IsExternal": false,
      "fromExternalList": false,
      "npi": "1000000012",
      "ID": "PROV-NICK",
      "DepartmentID": "DEP-SURG-1",
      "CanMessage": false
    },
    {
      "Name": "Springfield Nuclear Power Plant Employee Health Plan",
      "Relation": "Payer",
      "Specialty": "",
      "IsExternal": false,
      "fromExternalList": false,
      "npi": null,
      "ID": "PAYER-SNPP",
      "DepartmentID": "",
      "CanMessage": false
    },
    {
      "Name": "Dr. Velimirovic, MD",
      "Relation": null,
      "Specialty": "Cardiothoracic Surgery",
      "IsExternal": false,
      "fromExternalList": false,
      "npi": "1000000020",
      "ID": "PROV-VELIMIROVIC",
      "DepartmentID": "DEP-SURG-2",
      "CanMessage": true
    },
    {
      "Name": "Marvin Monroe, MD",
      "Relation": "Outside Provider",
      "Specialty": "Psychiatry",
      "IsExternal": true,
      "fromExternalList": true,
      "npi": null,
      "ID": "PROV-EXT-MONROE",
      "DepartmentID": "",
      "CanMessage": false
    }
  ]
}
```

</details>

---

### `get_provider_details`

One provider's profile: credentials, specialties, NPI, clinic locations with phone numbers, state licenses and photo URL. Identify the provider with the `ID` from get_care_team.

Arguments: ```json
{"provider_id":"PROV-HIBBERT"}
```

<details>
<summary><code>mode: raw</code> (1511 chars)</summary>

```json
{
  "name": "Julius Hibbert, MD",
  "photoUrl": "/MyChart/Content/Photos/julius-hibbert.jpg",
  "staticPhotoUrl": "",
  "bioPath": "/MyChart/app/providers/details?id=PROV-HIBBERT",
  "bioSlug": "julius-hibbert",
  "bioId": "PROV-HIBBERT-BIO",
  "nameLastFirst": "Hibbert, Julius, MD",
  "providerPatientRelation": 1,
  "gender": "Male",
  "race": [],
  "ethnicity": [],
  "credentials": "MD",
  "languages": [],
  "clinicalInterests": [],
  "specialtyIds": [
    "17"
  ],
  "locations": [
    {
      "id": "LOC-IM-1",
      "recordType": 1,
      "name": "Springfield General Hospital Internal Medicine",
      "address": [
        "742 Evergreen Terrace",
        "Springfield, IL 62701"
      ],
      "discreteAddress": {
        "streetAddress": [
          "742 Evergreen Terrace"
        ],
        "city": "Springfield",
        "state": "IL",
        "stateName": "Illinois",
        "zip": "62701",
        "country": "USA"
      },
      "coordinates": {
        "latitude": 39.7817,
        "longitude": -89.6501
      },
      "phoneNumber": "555-555-0110",
      "accessRestrictions": [],
      "telehealthStyles": [],
      "isInNetwork": true,
      "seesNewPatients": "",
      "bioSlug": "",
      "bioId": ""
    }
  ],
  "aboutMe": "",
  "videos": [],
  "webPageUrl": "",
  "npi": "1000000004",
  "patientGroupsSeen": [],
  "seesNewPatients": "",
  "specialties": [
    "Internal Medicine"
  ],
  "standardFilterNames": [],
  "nrxFilterNames": [],
  "managedCareFilterName": "",
  "rating": {
    "ratingValue": 0,
    "ratingMaxValue": 0,
    "ratingCount": 0
  },
  "reviews": [],
  "educationEntries": [],
  "publications": [],
  "allPublicationsUrl": "",
  "affiliations": [],
  "keywords": [],
  "boardCertifications": [],
  "licenses": [
    {
      "state": "Illinois",
      "licenseNumber": "036-118220"
    }
  ],
  "hospitalAffiliations": [],
  "isInternal": true,
  "completedCulturalTraining": "",
  "specialtySearchTerms": [],
  "id": "PROV-HIBBERT-DETAILS"
}
```

</details>

<details>
<summary><code>mode: standard</code> (561 chars)</summary>

- **name**: Julius Hibbert, MD
- **nameLastFirst**: Hibbert, Julius, MD
- **credentials**: MD
- **gender**: Male
- **specialties**: Internal Medicine
- **npi**: 1000000004
- **isInternal**: true

## locations (1)

| name | address | phoneNumber | isInNetwork |
| - | - | - | - |
| Springfield General Hospital Internal Medicine | 742 Evergreen Terrace, Springfield, IL 62701 | 555-555-0110 | true |

## licenses (1)

| state | licenseNumber |
| - | - |
| Illinois | 036-118220 |
- **photoUrl**: /MyChart/Content/Photos/julius-hibbert.jpg
- **aboutMe**: (empty)

</details>

<details>
<summary><code>mode: concise</code> (291 chars)</summary>

- **name**: Julius Hibbert, MD
- **credentials**: MD
- **specialties**: Internal Medicine
- **npi**: 1000000004

## locations (1)

| name | address | phoneNumber |
| - | - | - |
| Springfield General Hospital Internal Medicine | 742 Evergreen Terrace, Springfield, IL 62701 | 555-555-0110 |

</details>

<details>
<summary><code>mode: json</code> (487 chars)</summary>

```json
{
  "name": "Julius Hibbert, MD",
  "nameLastFirst": "Hibbert, Julius, MD",
  "credentials": "MD",
  "gender": "Male",
  "specialties": [
    "Internal Medicine"
  ],
  "npi": "1000000004",
  "isInternal": true,
  "locations": [
    {
      "name": "Springfield General Hospital Internal Medicine",
      "address": [
        "742 Evergreen Terrace",
        "Springfield, IL 62701"
      ],
      "phoneNumber": "555-555-0110",
      "isInNetwork": true
    }
  ],
  "licenses": [
    {
      "state": "Illinois",
      "licenseNumber": "036-118220"
    }
  ],
  "photoUrl": "/MyChart/Content/Photos/julius-hibbert.jpg",
  "aboutMe": ""
}
```

</details>

---

### `get_referrals`

Active and past referrals.

<details>
<summary><code>mode: raw</code> (414 chars)</summary>

```json
{
  "referralList": [
    {
      "internalId": "REF-001",
      "externalId": "REF-EXT-001",
      "status": "Approved",
      "statusString": "Approved",
      "creationDate": "01/10/2026",
      "dte": 0,
      "referredToProviderName": "Nick Riviera, MD",
      "referredByProviderName": "Julius Hibbert, MD",
      "referredToFacility": "Springfield Cardiology Associates",
      "start": "01/10/2026",
      "end": "04/10/2026"
    }
  ],
  "canSendMessage": false,
  "canSeeAuthorizations": false,
  "shouldRedirect": false
}
```

</details>

<details>
<summary><code>mode: standard</code> (413 chars)</summary>

- **canSeeAuthorizations**: false

## referralList (1)

| statusString | status | referredToProviderName | referredToFacility | referredByProviderName | start | end | creationDate | internalId | externalId |
| - | - | - | - | - | - | - | - | - | - |
| Approved | Approved | Nick Riviera, MD | Springfield Cardiology Associates | Julius Hibbert, MD | 01/10/2026 | 04/10/2026 | 01/10/2026 | REF-001 | REF-EXT-001 |

</details>

<details>
<summary><code>mode: concise</code> (264 chars)</summary>

## referralList (1)

| statusString | referredToProviderName | referredToFacility | referredByProviderName | start | end |
| - | - | - | - | - | - |
| Approved | Nick Riviera, MD | Springfield Cardiology Associates | Julius Hibbert, MD | 01/10/2026 | 04/10/2026 |

</details>

<details>
<summary><code>mode: json</code> (360 chars)</summary>

```json
{
  "canSeeAuthorizations": false,
  "referralList": [
    {
      "statusString": "Approved",
      "status": "Approved",
      "referredToProviderName": "Nick Riviera, MD",
      "referredToFacility": "Springfield Cardiology Associates",
      "referredByProviderName": "Julius Hibbert, MD",
      "start": "01/10/2026",
      "end": "04/10/2026",
      "creationDate": "01/10/2026",
      "internalId": "REF-001",
      "externalId": "REF-EXT-001"
    }
  ]
}
```

</details>

---

### `get_letters`

Letters from providers. Each entry carries the hnoId/csn needed by get_letter_details.

<details>
<summary><code>mode: raw</code> (637 chars)</summary>

```json
{
  "letters": [
    {
      "dateISO": "2025-11-20T16:00:00Z",
      "viewed": true,
      "hnoId": "LTR-002",
      "csn": "CSN-HOMER-003",
      "reason": "After Visit Summary - ER Visit",
      "empId": "PROV-NICK"
    },
    {
      "dateISO": "",
      "viewed": false,
      "hnoId": "LTR-003",
      "csn": "CSN-HOMER-004",
      "reason": "Sector 7G Safety Notice",
      "empId": "PROV-HIBBERT"
    },
    {
      "dateISO": "2026-01-10T16:00:00Z",
      "viewed": false,
      "hnoId": "LTR-001",
      "csn": "CSN-HOMER-002",
      "reason": "After Visit Summary - Annual Physical",
      "empId": "PROV-HIBBERT"
    }
  ],
  "users": {
    "PROV-HIBBERT": {
      "empId": "PROV-HIBBERT",
      "name": "Julius Hibbert, MD",
      "photoUrl": ""
    },
    "PROV-NICK": {
      "empId": "PROV-NICK",
      "name": "Nick Riviera, MD",
      "photoUrl": ""
    }
  },
  "departments": {}
}
```

</details>

<details>
<summary><code>mode: standard</code> (503 chars)</summary>

## letters (3)

| hnoId | csn | dateISO | reason | viewed | empId | providerName |
| - | - | - | - | - | - | - |
| LTR-001 | CSN-HOMER-002 | 2026-01-10T16:00:00Z | After Visit Summary - Annual Physical | false | PROV-HIBBERT | Julius Hibbert, MD |
| LTR-002 | CSN-HOMER-003 | 2025-11-20T16:00:00Z | After Visit Summary - ER Visit | true | PROV-NICK | Nick Riviera, MD |
| LTR-003 | CSN-HOMER-004 | (empty) | Sector 7G Safety Notice | false | PROV-HIBBERT | Julius Hibbert, MD |

## departments

(empty)

</details>

<details>
<summary><code>mode: concise</code> (424 chars)</summary>

## letters (3)

| hnoId | csn | dateISO | reason | viewed | providerName |
| - | - | - | - | - | - |
| LTR-001 | CSN-HOMER-002 | 2026-01-10T16:00:00Z | After Visit Summary - Annual Physical | false | Julius Hibbert, MD |
| LTR-002 | CSN-HOMER-003 | 2025-11-20T16:00:00Z | After Visit Summary - ER Visit | true | Nick Riviera, MD |
| LTR-003 | CSN-HOMER-004 | (empty) | Sector 7G Safety Notice | false | Julius Hibbert, MD |

</details>

<details>
<summary><code>mode: json</code> (577 chars)</summary>

```json
{
  "letters": [
    {
      "hnoId": "LTR-001",
      "csn": "CSN-HOMER-002",
      "dateISO": "2026-01-10T16:00:00Z",
      "reason": "After Visit Summary - Annual Physical",
      "viewed": false,
      "empId": "PROV-HIBBERT",
      "providerName": "Julius Hibbert, MD"
    },
    {
      "hnoId": "LTR-002",
      "csn": "CSN-HOMER-003",
      "dateISO": "2025-11-20T16:00:00Z",
      "reason": "After Visit Summary - ER Visit",
      "viewed": true,
      "empId": "PROV-NICK",
      "providerName": "Nick Riviera, MD"
    },
    {
      "hnoId": "LTR-003",
      "csn": "CSN-HOMER-004",
      "dateISO": "",
      "reason": "Sector 7G Safety Notice",
      "viewed": false,
      "empId": "PROV-HIBBERT",
      "providerName": "Julius Hibbert, MD"
    }
  ],
  "departments": {}
}
```

</details>

---

### `get_letter_details`

The full contents of one letter listed by get_letters.

Arguments: ```json
{"hno_id":"LTR-001","csn":"CSN-HOMER-002"}
```

<details>
<summary><code>mode: raw</code> (483 chars)</summary>

```json
{
  "bodyHTML": "<h2>After Visit Summary</h2><p>Patient: Homer Simpson</p><p>Date: January 10, 2026</p><p>Provider: Dr. Julius Hibbert</p><p>Reason: Annual Physical</p><p>Assessment: Patient is obese (BMI 35.3). Hypertension not well controlled. Hypercholesterolemia - lipid panel shows elevated LDL and triglycerides.</p><p>Plan: Continue current medications. Referred to weight management program. Follow up in 3 months. Dietary counseling recommended - reduce donut consumption.</p>"
}
```

</details>

<details>
<summary><code>mode: standard</code> (475 chars)</summary>

- **bodyHTMLText**:

After Visit Summary  
  
Patient: Homer Simpson  
  
Date: January 10, 2026  
  
Provider: Dr. Julius Hibbert  
  
Reason: Annual Physical  
  
Assessment: Patient is obese (BMI 35.3). Hypertension not well controlled. Hypercholesterolemia - lipid panel shows elevated LDL and triglycerides.  
  
Plan: Continue current medications. Referred to weight management program. Follow up in 3 months. Dietary counseling recommended - reduce donut consumption.

</details>

<details>
<summary><code>mode: concise</code> (475 chars)</summary>

- **bodyHTMLText**:

After Visit Summary  
  
Patient: Homer Simpson  
  
Date: January 10, 2026  
  
Provider: Dr. Julius Hibbert  
  
Reason: Annual Physical  
  
Assessment: Patient is obese (BMI 35.3). Hypertension not well controlled. Hypercholesterolemia - lipid panel shows elevated LDL and triglycerides.  
  
Plan: Continue current medications. Referred to weight management program. Follow up in 3 months. Dietary counseling recommended - reduce donut consumption.

</details>

<details>
<summary><code>mode: json</code> (460 chars)</summary>

```json
{
  "bodyHTMLText": "After Visit Summary\n\nPatient: Homer Simpson\n\nDate: January 10, 2026\n\nProvider: Dr. Julius Hibbert\n\nReason: Annual Physical\n\nAssessment: Patient is obese (BMI 35.3). Hypertension not well controlled. Hypercholesterolemia - lipid panel shows elevated LDL and triglycerides.\n\nPlan: Continue current medications. Referred to weight management program. Follow up in 3 months. Dietary counseling recommended - reduce donut consumption."
}
```

</details>

---

### `get_documents`

Clinical documents and visit records.

<details>
<summary><code>mode: raw</code> (33020 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/documents/viewer/LoadOtherDocuments",
      "method": "POST",
      "requestBody": {
        "isInitialLoad": false
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "documents": [
          {
            "blobCat": "20",
            "dcsID": "WP-247lGHTsdDTcwk3oIvkIczRBATfUv7ZqYqJgAvyeSt3hwp5OtrLwIC1cEzo0uP7rytjyzjJakCjauJ-2BTsdD-3D-3D",
            "docID": "WP-247bWvX8fxtcaIvASba4cPXp0RBQpVzyMcJcKvSyOnRBEZX0tLZi2QLg8bcC891pkvRMHHFSawtqeFyME3HReh72DN78Es-2BX8fx-3D-3D",
            "date": "8/15/2023",
            "dateRaw": "66701",
            "dat": "WP-247DXY4hsrxIqIOx12J0GdfTt6gxy9XUgcQhnUfKKLNlpMQZ6jLyaG6hvY1kqrVHVm09Alf4SK4X-2B4hsr-3D-3D",
            "docExt": "PDF",
            "docDesc": "",
            "docType": "Visit Summary",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          },
          {
            "blobCat": "20",
            "dcsID": "WP-247lGHibqmKgWK7yX6HPr1x10z6DuOcke0DO1mXxd5zPyVeP8uogyQLoZ259553zclEdoysO0gXUNI-2Bibqm-3D-3D",
            "docID": "WP-247bWvmr8G46eS9OB2DrnhpjmNizAEoWy4fKBGB3V91puZS12eKUGYDYRmdvPRjn4JO7wYAMyiDMfCHFJF73IRczUQKoCQ-2Bmr8G-3D-3D",
            "date": "7/15/2023",
            "dateRaw": "66670",
            "dat": "WP-247DXYpyXqYccaSlinkjLXnrvqLGv2owWuIXGN6h3RPd7CzqRCsquIYHMnwlXBBJ9MzoDmeYYSmN-2BpyXq-3D-3D",
            "docExt": "PDF",
            "docDesc": "",
            "docType": "Visit Summary",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          }
        ]
      }
    },
    {
      "path": "/api/documents/viewer/LoadOtherDocuments",
      "method": "POST",
      "requestBody": {
        "isInitialLoad": true
      },
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "documents": [
          {
            "blobCat": "20",
            "dcsID": "WP-247lGWWk9Lxdg0SKDzBn2KsUFFjbE2WWdRDzOMAQplTj8eeinV5BOeiK7Z3b0EA2P7f3gWOavR7N8C-2BWk9L-3D-3D",
            "docID": "WP-247bWAO21f7r0MSOljRBcK0wD1Fr4EUMnLrHUcwKJZplmwwKFltD8WOaflJDuoy09ZZN2ccSZzzdgGU2d7dxIa8G5j1tII-2BO21f-3D-3D",
            "date": "1/10/2026",
            "dateRaw": "67580",
            "dat": "WP-247DXJtL79l9BbrHZBdXfxl5dzxFjpXDd5NtBxbHNdhftPfVP7T7xJVVzRDvJNBZRZHNTzNtDv5r-2BtL79-3D-3D",
            "docExt": "PDF",
            "docDesc": "",
            "docType": "After Visit Summary",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": true,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          },
          {
            "blobCat": "3",
            "dcsID": "WP-247lGHNbU5NVYLxbizDZkb5bC1Rh0TfH4B5jI53fIP33yz7jY1lZgrh3EdxVq9TLQ159IjNvsrN9wp-2BNbU5-3D-3D",
            "docID": "WP-247bWvhxs1nHQ7DXYtXxY9vNcHvbellpqFHJup7fcZJLgNBh8L3toZNFAzxTOVNZiBzlUNNXSrL1cdV76xpxWDpR21l3aJ-2Bhxs1-3D-3D",
            "date": "11/4/2025",
            "dateRaw": "67513",
            "dat": "WP-247DXYyMC77l7c604zx7vWmoKxl1ZwaGkTHjlIE443HpbyawiFr1da4s0rn9liOC2zNbtqWsSBNP-2ByMC7-3D-3D",
            "docExt": "HTML",
            "docDesc": "",
            "docType": "Consent - Procedure",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": true,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          },
          {
            "blobCat": "185",
            "dcsID": "WP-247lG2IutpLxCyKoZrJNAMsEXdzZAsMuH35rEOQ6zpd5AYEYxHzloSGcPnFfoYEmvHzhWuo2LNrxgC-2BIutp-3D-3D",
            "docID": "WP-247bWgUCN95rmEsgTfxXIcYOJZX3U0oUTHVhKIAKrjJBEeyURlNLkAciZrlxIi2yHT3RYQaOvfbtiEYszh7XsK2sZr9B6a-2BUCN9-3D-3D",
            "date": "9/18/2025",
            "dateRaw": "67466",
            "dat": "WP-247DXn7DLrRzX1hnH9RZjlPv7ZrxZXT5NLnTJHJLnjppt9PXZvTFbPnDjvLB1x5JDNBBh3vL953f-2B7DLr-3D-3D",
            "docExt": "JPG",
            "docDesc": "Front and back",
            "docType": "Insurance Card",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          },
          {
            "blobCat": "20",
            "dcsID": "WP-247lGnXlgFXxUbNj6dttwnPtuLH7YhDJujpbupRpYFx3mHl7IzphsldnoH9tiVVxKXF3a977mx5vON-2BXlgF-3D-3D",
            "docID": "WP-247bWRf74tftIdDXCbHHqbDxs15fUfdXGjJVUhdtKt5no7l1odB7yVp3Ij9HqZhBgJxrWVp58jRJs5VZ6PBHu9RTmlr12l-2Bf74t-3D-3D",
            "date": "6/2/2025",
            "dateRaw": "67358",
            "dat": "WP-247DX2sy0bLJ3gMS8jptDY6K8LzZrCCCinhLpScM2fhXFOI0yvtPJUQKObjtl6s8KbdhLg0WY31x-2Bsy0b-3D-3D",
            "docExt": "TIF",
            "docDesc": "",
            "docType": "Outside Records",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          },
          {
            "blobCat": "20",
            "dcsID": "WP-247lGYGktNFLaoyWj15zAI4KpNTbsMgmb5HNkyEmp93rgSkS1lz5Ak0Y9TFRIoq2jfVH0IQmjHVP0k-2BGktN-3D-3D",
            "docID": "WP-247bWGSkxTl3MOUYhx11Mu8GrJd7O6q0VDpxGmQOFvVj008IvVxBwkiMRLjJOmu49PfTCAEI7xXlGUYaLPxLS8CaRbphyM-2BSkxT-3D-3D",
            "date": "5/15/2025",
            "dateRaw": "67340",
            "dat": "WP-247DXH9xVbTLVNZV1jJzp5XnlzFxjrVjfnvD5ddrhXpdH9Xld5ZlH9vFpXXL3z1f199x7vrz3RhD-2B9xVb-3D-3D",
            "docExt": "PDF",
            "docDesc": "",
            "docType": "Visit Summary",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          },
          {
            "blobCat": "20",
            "dcsID": "WP-247lGJVng9tjmd3F0ZtVwLHjMbrTQHnXsVVTS1bfwZPvw33pmPNj0ddDw3r941hNIJBTe9TXOd7FOV-2BVng9-3D-3D",
            "docID": "WP-247bW1lvoPPrAlzFCzx7yF3jOphJWffz6rz78ddz8Vx1k9pHq1PP4VdDaPhJU91Vgh9VAvL7clFfQNhlwlf7INvREzb1yt-2BlvoP-3D-3D",
            "date": "4/15/2025",
            "dateRaw": "67310",
            "dat": "WP-247DXWuEEpDlLe4q01fnfQYOCLnNTS2cSPfZJAMQs5HL1Gsso7nfpye2obb73kQOEJDntIyI2nxj-2BuEEp-3D-3D",
            "docExt": "PDF",
            "docDesc": "",
            "docType": "Visit Summary",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          },
          {
            "blobCat": "20",
            "dcsID": "WP-247lG4MArj9TAo8klbHFM4awx7nn2oe6LlPfCCY0VBzTMKCO7RPd66gc1nb3kmMsFxv5ywU8vVFDaW-2BMArj-3D-3D",
            "docID": "WP-247bWmQu5Zx5ikce5bnnS8i8TtXXs0kg5BdxaMgML1V74MKMXnhLKc6M7tH5m4G4pHJjAWiGJjX3qy22JBXpm4S8JJNLca-2BQu5Z-3D-3D",
            "date": "3/15/2025",
            "dateRaw": "67279",
            "dat": "WP-247DXlzpLjJ7dTD3pFTz3rNDlLDTFnd5JndjjnDLrfdx375ldHFnZxRtV7PhHT1fRxP7bXH5Z7RJ-2BzpLj-3D-3D",
            "docExt": "PDF",
            "docDesc": "",
            "docType": "Visit Summary",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          },
          {
            "blobCat": "20",
            "dcsID": "WP-247lGpHxAHVbEZBHW39rkjPTslfVCdrP4jttYxbpQdVnirfN01vpintlMtB5eVFTSD9fsHFLy7PJQF-2BHxAH-3D-3D",
            "docID": "WP-247bWXj5UFZHSZPxQXn1w3Nh2rDbyJ1bqjFL4b3bABHLwn5ZmdpDGF9ritjpivNTUPBJYtJVSd9H81RXcxj3oZxL05nRw5-2Bj5UF-3D-3D",
            "date": "2/15/2025",
            "dateRaw": "67251",
            "dat": "WP-247DX086WXfFjmy8afl3ZEYSYZFDN2qg4t1pV8KUcb33tYcUSJftX20ewRDbhgcOgzHh3EGWkTvZ-2B86WX-3D-3D",
            "docExt": "PDF",
            "docDesc": "",
            "docType": "Visit Summary",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          },
          {
            "blobCat": "20",
            "dcsID": "WP-247lGaWK3vjbSAiyprFXaa6uv1pds6MaP5bRGqmsfRndYMiktBjxw8YadpzRQAw67t1VkKuwdvTjGY-2BWK3v-3D-3D",
            "docID": "WP-247bWEeQ7VvRWUOMNnXVYA6KLvHNA2gOjJBRGKECz9tBSYUcJXhB0gAOnDDlI82o71Zd0IOcDrd3yees9VZ96CAqNFJROI-2BeQ7V-3D-3D",
            "date": "1/15/2025",
            "dateRaw": "67220",
            "dat": "WP-247DXFttHvffJzLnbXxdPdxZt7JNTFzvVJZl3btP9hlnX9xd1JRhDfRnvzTfBxlpBV55dzTLtlXB-2BttHv-3D-3D",
            "docExt": "PDF",
            "docDesc": "",
            "docType": "Visit Summary",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          },
          {
            "blobCat": "20",
            "dcsID": "WP-247lGWyRC8pkmcnTpSDRsRdFsU6ZqMNYckXpfmNzorP5I8IdYwxo4wR7XmBTi3ld28Ux42j6KUB3Js-2ByRC8-3D-3D",
            "docID": "WP-247bWAyt64L8QurPJGppknp5oEYjA6bImk1H7wFP0fZ7gm6HOKvQY8dJh8VZK5fL8AOvOe72KWnNpazJshNxEau1m4bQ8k-2Byt64-3D-3D",
            "date": "12/15/2024",
            "dateRaw": "67189",
            "dat": "WP-247DXJR4B6pGIiWEct01St99fJpWXml6SsAsgtClYp57LlTyLKD6ym4GkzsLInBlLD9ERSZk0Gim-2BR4B6-3D-3D",
            "docExt": "PDF",
            "docDesc": "",
            "docType": "Visit Summary",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false,
            "onlyAllowedPreview": false
          },
          {
            "blobCat": "20",
            "dcsID": "WP-247lGWjirZMA8CJ1GRSCtbL3o8PMXZUy4cD5EF06PzvBEMbchhqsC8zvqJmWTDfF2230VJSKSC3zMB-2BjirZ-3D-3D",
            "docID": "WP-247bWAjAZVAykWnD0rQEL7PXYKT4594y8IVtwLwQZ7nDEmNWnLcSqKJzmFwiT39ZyG7YRDSWyAfNQH2ohT9NE8LGlFSUc8-2BjAZV-3D-3D",
            "date": "11/15/2024",
            "dateRaw": "67159",
            "dat": "WP-247DXJgnSrEcAKaWfobEbxTndRkhan4GKuykLWzYv13d3xC36p88UuuATYxYJNvxThgNgzc0gOao-2BgnSr-3D-3D",
            "docExt": "PDF",
            "docDesc": "",
            "docType": "Visit Summary",
            "pendingApprovalStatus": 0,
            "rejectionReasonFreetext": "",
            "wasESigned": false,
            "downloadOnly": false,
            "new": false,
            "isExpired": false,
            "pendingRequiredSignatures": false
… (truncated; 28308 more characters)
```

</details>

<details>
<summary><code>mode: standard</code> (20096 chars)</summary>

## documents (27)

### documents 1

- **dcsID**: WP-247lGWWk9Lxdg0SKDzBn2KsUFFjbE2WWdRDzOMAQplTj8eeinV5BOeiK7Z3b0EA2P7f3gWOavR7N8C-2BWk9L-3D-3D
- **docID**: WP-247bWAO21f7r0MSOljRBcK0wD1Fr4EUMnLrHUcwKJZplmwwKFltD8WOaflJDuoy09ZZN2ccSZzzdgGU2d7dxIa8G5j1tII-2BO21f-3D-3D
- **docType**: After Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 1/10/2026
- **dateRaw**: 67580
- **dateISO**: 2026-01-10
- **blobCat**: 20
- **dat**: WP-247DXJtL79l9BbrHZBdXfxl5dzxFjpXDd5NtBxbHNdhftPfVP7T7xJVVzRDvJNBZRZHNTzNtDv5r-2BtL79-3D-3D
- **new**: true
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 2

- **dcsID**: WP-247lGHNbU5NVYLxbizDZkb5bC1Rh0TfH4B5jI53fIP33yz7jY1lZgrh3EdxVq9TLQ159IjNvsrN9wp-2BNbU5-3D-3D
- **docID**: WP-247bWvhxs1nHQ7DXYtXxY9vNcHvbellpqFHJup7fcZJLgNBh8L3toZNFAzxTOVNZiBzlUNNXSrL1cdV76xpxWDpR21l3aJ-2Bhxs1-3D-3D
- **docType**: Consent - Procedure
- **docDesc**: (empty)
- **docExt**: HTML
- **date**: 11/4/2025
- **dateRaw**: 67513
- **dateISO**: 2025-11-04
- **blobCat**: 3
- **dat**: WP-247DXYyMC77l7c604zx7vWmoKxl1ZwaGkTHjlIE443HpbyawiFr1da4s0rn9liOC2zNbtqWsSBNP-2ByMC7-3D-3D
- **new**: false
- **wasESigned**: true
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 3

- **dcsID**: WP-247lG2IutpLxCyKoZrJNAMsEXdzZAsMuH35rEOQ6zpd5AYEYxHzloSGcPnFfoYEmvHzhWuo2LNrxgC-2BIutp-3D-3D
- **docID**: WP-247bWgUCN95rmEsgTfxXIcYOJZX3U0oUTHVhKIAKrjJBEeyURlNLkAciZrlxIi2yHT3RYQaOvfbtiEYszh7XsK2sZr9B6a-2BUCN9-3D-3D
- **docType**: Insurance Card
- **docDesc**: Front and back
- **docExt**: JPG
- **date**: 9/18/2025
- **dateRaw**: 67466
- **dateISO**: 2025-09-18
- **blobCat**: 185
- **dat**: WP-247DXn7DLrRzX1hnH9RZjlPv7ZrxZXT5NLnTJHJLnjppt9PXZvTFbPnDjvLB1x5JDNBBh3vL953f-2B7DLr-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 4

- **dcsID**: WP-247lGnXlgFXxUbNj6dttwnPtuLH7YhDJujpbupRpYFx3mHl7IzphsldnoH9tiVVxKXF3a977mx5vON-2BXlgF-3D-3D
- **docID**: WP-247bWRf74tftIdDXCbHHqbDxs15fUfdXGjJVUhdtKt5no7l1odB7yVp3Ij9HqZhBgJxrWVp58jRJs5VZ6PBHu9RTmlr12l-2Bf74t-3D-3D
- **docType**: Outside Records
- **docDesc**: (empty)
- **docExt**: TIF
- **date**: 6/2/2025
- **dateRaw**: 67358
- **dateISO**: 2025-06-02
- **blobCat**: 20
- **dat**: WP-247DX2sy0bLJ3gMS8jptDY6K8LzZrCCCinhLpScM2fhXFOI0yvtPJUQKObjtl6s8KbdhLg0WY31x-2Bsy0b-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 5

- **dcsID**: WP-247lGYGktNFLaoyWj15zAI4KpNTbsMgmb5HNkyEmp93rgSkS1lz5Ak0Y9TFRIoq2jfVH0IQmjHVP0k-2BGktN-3D-3D
- **docID**: WP-247bWGSkxTl3MOUYhx11Mu8GrJd7O6q0VDpxGmQOFvVj008IvVxBwkiMRLjJOmu49PfTCAEI7xXlGUYaLPxLS8CaRbphyM-2BSkxT-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 5/15/2025
- **dateRaw**: 67340
- **dateISO**: 2025-05-15
- **blobCat**: 20
- **dat**: WP-247DXH9xVbTLVNZV1jJzp5XnlzFxjrVjfnvD5ddrhXpdH9Xld5ZlH9vFpXXL3z1f199x7vrz3RhD-2B9xVb-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 6

- **dcsID**: WP-247lGJVng9tjmd3F0ZtVwLHjMbrTQHnXsVVTS1bfwZPvw33pmPNj0ddDw3r941hNIJBTe9TXOd7FOV-2BVng9-3D-3D
- **docID**: WP-247bW1lvoPPrAlzFCzx7yF3jOphJWffz6rz78ddz8Vx1k9pHq1PP4VdDaPhJU91Vgh9VAvL7clFfQNhlwlf7INvREzb1yt-2BlvoP-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 4/15/2025
- **dateRaw**: 67310
- **dateISO**: 2025-04-15
- **blobCat**: 20
- **dat**: WP-247DXWuEEpDlLe4q01fnfQYOCLnNTS2cSPfZJAMQs5HL1Gsso7nfpye2obb73kQOEJDntIyI2nxj-2BuEEp-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 7

- **dcsID**: WP-247lG4MArj9TAo8klbHFM4awx7nn2oe6LlPfCCY0VBzTMKCO7RPd66gc1nb3kmMsFxv5ywU8vVFDaW-2BMArj-3D-3D
- **docID**: WP-247bWmQu5Zx5ikce5bnnS8i8TtXXs0kg5BdxaMgML1V74MKMXnhLKc6M7tH5m4G4pHJjAWiGJjX3qy22JBXpm4S8JJNLca-2BQu5Z-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 3/15/2025
- **dateRaw**: 67279
- **dateISO**: 2025-03-15
- **blobCat**: 20
- **dat**: WP-247DXlzpLjJ7dTD3pFTz3rNDlLDTFnd5JndjjnDLrfdx375ldHFnZxRtV7PhHT1fRxP7bXH5Z7RJ-2BzpLj-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 8

- **dcsID**: WP-247lGpHxAHVbEZBHW39rkjPTslfVCdrP4jttYxbpQdVnirfN01vpintlMtB5eVFTSD9fsHFLy7PJQF-2BHxAH-3D-3D
- **docID**: WP-247bWXj5UFZHSZPxQXn1w3Nh2rDbyJ1bqjFL4b3bABHLwn5ZmdpDGF9ritjpivNTUPBJYtJVSd9H81RXcxj3oZxL05nRw5-2Bj5UF-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 2/15/2025
- **dateRaw**: 67251
- **dateISO**: 2025-02-15
- **blobCat**: 20
- **dat**: WP-247DX086WXfFjmy8afl3ZEYSYZFDN2qg4t1pV8KUcb33tYcUSJftX20ewRDbhgcOgzHh3EGWkTvZ-2B86WX-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 9

- **dcsID**: WP-247lGaWK3vjbSAiyprFXaa6uv1pds6MaP5bRGqmsfRndYMiktBjxw8YadpzRQAw67t1VkKuwdvTjGY-2BWK3v-3D-3D
- **docID**: WP-247bWEeQ7VvRWUOMNnXVYA6KLvHNA2gOjJBRGKECz9tBSYUcJXhB0gAOnDDlI82o71Zd0IOcDrd3yees9VZ96CAqNFJROI-2BeQ7V-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 1/15/2025
- **dateRaw**: 67220
- **dateISO**: 2025-01-15
- **blobCat**: 20
- **dat**: WP-247DXFttHvffJzLnbXxdPdxZt7JNTFzvVJZl3btP9hlnX9xd1JRhDfRnvzTfBxlpBV55dzTLtlXB-2BttHv-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 10

- **dcsID**: WP-247lGWyRC8pkmcnTpSDRsRdFsU6ZqMNYckXpfmNzorP5I8IdYwxo4wR7XmBTi3ld28Ux42j6KUB3Js-2ByRC8-3D-3D
- **docID**: WP-247bWAyt64L8QurPJGppknp5oEYjA6bImk1H7wFP0fZ7gm6HOKvQY8dJh8VZK5fL8AOvOe72KWnNpazJshNxEau1m4bQ8k-2Byt64-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 12/15/2024
- **dateRaw**: 67189
- **dateISO**: 2024-12-15
- **blobCat**: 20
- **dat**: WP-247DXJR4B6pGIiWEct01St99fJpWXml6SsAsgtClYp57LlTyLKD6ym4GkzsLInBlLD9ERSZk0Gim-2BR4B6-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 11

- **dcsID**: WP-247lGWjirZMA8CJ1GRSCtbL3o8PMXZUy4cD5EF06PzvBEMbchhqsC8zvqJmWTDfF2230VJSKSC3zMB-2BjirZ-3D-3D
- **docID**: WP-247bWAjAZVAykWnD0rQEL7PXYKT4594y8IVtwLwQZ7nDEmNWnLcSqKJzmFwiT39ZyG7YRDSWyAfNQH2ohT9NE8LGlFSUc8-2BjAZV-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 11/15/2024
- **dateRaw**: 67159
- **dateISO**: 2024-11-15
- **blobCat**: 20
- **dat**: WP-247DXJgnSrEcAKaWfobEbxTndRkhan4GKuykLWzYv13d3xC36p88UuuATYxYJNvxThgNgzc0gOao-2BgnSr-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 12

- **dcsID**: WP-247lGWUXcwhQ8czPhW5jyHL7YQEZUCTaeWh3BARjqNF3gASfuOl8SWrP7W3lQVZHsi8bq096QyBLVa-2BUXcw-3D-3D
- **docID**: WP-247bWAUb8aHKyO3vpydfWzJFiy0NuShm86NPZax5IlVBqk4BMyfCSAnh5YfTwNpbKiOhqY1gQaV5rWBfGzd1EK6Dy27Gyi-2BUb8a-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 10/15/2024
- **dateRaw**: 67128
- **dateISO**: 2024-10-15
- **blobCat**: 20
- **dat**: WP-247DXJxIJGNW6YgwMt8XQLV11j9gpiRkGEKMCdUt257VVxHCxezEEIOII3w9oN1dJ5HE5EbswQ6U-2BxIJG-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 13

- **dcsID**: WP-247lGWFwtjmaW0pBMlEiP31zcAluTNyuOQvX8b4YvdNH6ArwbJGqoAhjaJ8oTPZ3c8Nq5lgui0r1cj-2BFwtj-3D-3D
- **docID**: WP-247bWAFOfvO8iU3HABEEjnZ1giRIltkmscDHEp8eTlXPsaZYhnAQk29BETI0fT9xakPgtBWG8QNFuzSk7h1xIuVklhaSsi-2BFOfv-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 9/15/2024
- **dateRaw**: 67098
- **dateISO**: 2024-09-15
- **blobCat**: 20
- **dat**: WP-247DXJCVmdC20cWIla16F7pTl5upInW86OmSp2TcrdHFTtWVwxwGe2663oFEvd1vlDYDiDwSmYYq-2BCVmd-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 14

- **dcsID**: WP-247lGWwFGoxawgZZLgHHUt9xGOoN2W1KGIJ9nuZHMP5Xua250UriIErNJMdxcvXJA4a780juy2l5Bs-2BwFGo-3D-3D
- **docID**: WP-247bWA0ZIorw2CntR2rDiNJ5MkK7kcf6qoJjHoJfmp7xEEkfSaz2YUFV9AVtObPjwEqTQY5km0pbD893IzBtmagh8cN6KO-2B0ZIo-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 8/15/2024
- **dateRaw**: 67067
- **dateISO**: 2024-08-15
- **blobCat**: 20
- **dat**: WP-247DXJTGRILMcimIyP2ty3lhtDJGlGBosOgKYXQNmnD5D9dovMN2yYCkeVOHMzZRvrTkzcJU6cKg-2BTGRI-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 15

- **dcsID**: WP-247lGWh2XxISQ6Zt8PwuXFTfSEDKBhosyczZq7Sop5nNYONuVpkowIpRa7IK79Ph8qpI5FUQU6jh45-2Bh2Xx-3D-3D
- **docID**: WP-247bWAlMpxiYs8f7sZOeFb1F8oZmhFii0yprYl4gFxdjE2vgvjKC2kr5KPImr5Pl04NwJv8aG29N6boGf3r7yqNERV4UWw-2BlMpx-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 7/15/2024
- **dateRaw**: 67036
- **dateISO**: 2024-07-15
- **blobCat**: 20
- **dat**: WP-247DXJiTujIQiS8gH2129j1NVXKzMJ8S4gAyhIla5d3BTpOPGzcWC4OyN6zW5pTvfZuRcbAqW6G2-2BiTuj-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 16

- **dcsID**: WP-247lGWST22ZgywdNzo5VWfnDqWmN88Z0kmdvb61B0z9TEGoRQMjayCpXNy7DKzxhE64lMebQUWP19S-2BST22-3D-3D
- **docID**: WP-247bWAWfOsDOMoBtN05RUpDFwEON28TUq0XTTw9Xonxn06yJamRQogZhz8Xz4NJJ2CEXi0dKoOxLvGDturVhuYOR2UhumW-2BWfOs-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 6/15/2024
- **dateRaw**: 67006
- **dateISO**: 2024-06-15
- **blobCat**: 20
- **dat**: WP-247DXJzyhstkKO0oIVwdCBzFvB5oXGNq6q6SOna5i3JbFjFYns3qkCqyupWp0bxt7LDWrOLOAaKq-2Bzyhs-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 17

- **dcsID**: WP-247lGWDkhnUMMYLT8P6elP1JqMBAjD26IohRCVUSLX9NMgzg9ZS0s81lY1wsVXt5OihWDH4SiCpXov-2BDkhn-3D-3D
- **docID**: WP-247bWAH43X2K2eDPeZUk5BzhOG3Gh3Gm4iztaj2QlLD96UrI3JsY2sFd4rkcbZvP8G5YZPUsO61pGtkIHZbRQKfudvuIy2-2BH43X-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 5/15/2024
- **dateRaw**: 66975
- **dateISO**: 2024-05-15
- **blobCat**: 20
- **dat**: WP-247DXJEZmbU6UIwAxSlYTlz9zTgb6bYQAYMEr4Xe7nPhbfgfqhcci8o49QTArLPpVrE5CRCGw4sw-2BEZmb-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 18

- **dcsID**: WP-247lGWuBg2nUam1JFOXLiPNbiGEpYmZUqGp1hk1vYPvH0qanQibKw25l10PDsntRaug7gUZKMm7Nre-2BuBg2-3D-3D
- **docID**: WP-247bWA2tYybwi6NVpu7bArt588SdCM7Oa4phDadhIxzPAiQrEOFkkWB9BMbvizD7QoO3MkFQ6QvJd4flCxfb6cQvic5iek-2B2tYy-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 4/15/2024
- **dateRaw**: 66945
- **dateISO**: 2024-04-15
- **blobCat**: 20
- **dat**: WP-247DXJV4d0VaKaQ6ahS3ghlH3Xti56Rmi48Um56dK9VPvfXIFU1OSIYKGB4HYJ1rbj1QlyfkCIeM-2BV4d0-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 19

- **dcsID**: WP-247lGWfyHBSkeWbDGBYkp13P4CrkFxwQwmjJ0FqQPBVxUiN2RxMsIQfHezAuHTZVM4Fi3x2EWUF3AX-2BfyHB-3D-3D
- **docID**: WP-247bWAnAHP6q4elXyd6yzfZnsutsBP6EaU3lEFwsRdPHmEBkxtky04b5Yl2MNxjDeUjsRDgaAWZhsRcoxPxTuE5Upx8cME-2BnAHP-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 3/15/2024
- **dateRaw**: 66914
- **dateISO**: 2024-03-15
- **blobCat**: 20
- **dat**: WP-247DXJknulyM2eSURaV6h5tHFpev49uQs4SoLSp6hvVVhxQbmRokeWIklsJchFHBLHCdUZQy2Uu2-2Bknul-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 20

- **dcsID**: WP-247lGH1mzz96Kij8IjAOwVHf6rts3HhqiYx6Ilkiy5jz4L9s3ZfSKwVgQ9uWShRRER5MLHj8EqDQKL-2B1mzz-3D-3D
- **docID**: WP-247bWv1AVvLiOwZog5gwMFdtGpLejhVKuyJkgrW2GdjhSV9IZV9ciyLicbOyy3Z5895arrd8C4l2cJe4YFtn6LRcHTTyem-2B1AVv-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 2/15/2024
- **dateRaw**: 66885
- **dateISO**: 2024-02-15
- **blobCat**: 20
- **dat**: WP-247DXYcT8X9qoyavZsV2sxNVNcM7GxZmKoc7nMH6UNzPjWiz8dtMsk4z1g1as7FDfS03ElPW4m8n-2BcT8X-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 21

- **dcsID**: WP-247lGHGNGSImyY1yToNPTjPjOrcRw8qUWc1AjS1VTT3tI5aXSGswqOpqlaj77FZNsXMdAWCkqW7Qzq-2BGNGS-3D-3D
- **docID**: WP-247bWvGtyosMoqnwxWRPVHRHQ9QLwuywOmHKvUTrbv9D6LKF8YyYQK9kDGBDpl7hqRCxqa8aWeDwJUd9vbLZAl6roqcOeO-2BGtyo-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 1/15/2024
- **dateRaw**: 66854
- **dateISO**: 2024-01-15
- **blobCat**: 20
- **dat**: WP-247DXYNs7cYKEAk7Yp855zdHN2XCvuGyWEuHar69pdHxrsj0NoGWEYa3SzAvLp1rXYtk9eiso2Sz-2BNs7c-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 22

- **dcsID**: WP-247lGHV4xXfkm8HAa5AGeP7dshFutjFc8irYUf00a35TOBPcPrLeUuz4APCOo59veLFeHRLesKV8Wt-2BV4xX-3D-3D
- **docID**: WP-247bWvVSPjHmYsfIOBWKQVnXcxR0DBdkQ25W2fiUyBh7y5NiRLdmq4bGyPCyA3tB4v9iljJ2qS5UOhGQI5Tn8pzyVDXOYm-2BVSPj-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 12/15/2023
- **dateRaw**: 66823
- **dateISO**: 2023-12-15
- **blobCat**: 20
- **dat**: WP-247DXY6NGTlGgyMzra1kEnLNDqKLUtLEmIEdXYdsyvFrd0MbwrvOKAGhRM3uITlRnA4tWfp4gyOh-2B6NGT-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 23

- **dcsID**: WP-247lGHkHIOiwCsjyD2rvP5PtmPcnAmsKEGJudWjL5bDFedUPCUQYCkrMjeNpXp3nA98z8cCsWsRcZC-2BkHIO-3D-3D
- **docID**: WP-247bWvkf0a2MmOF4hKFzXrX341yrcKg4OcLO9CNHPPzFIbkfO2mQGWfsbgX7VnjVgNc3gkAuAqT4HiNPpVZVObaFUemYke-2Bkf0a-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 11/15/2023
- **dateRaw**: 66793
- **dateISO**: 2023-11-15
- **blobCat**: 20
- **dat**: WP-247DXYrAr24ys2ydAJQ7dPPZbkdWD2sQQY6PAXsfl1j196Tq9ymiE6Y3YRc9xJpvtkNi5yyKuQi7-2BrAr2-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 24

- **dcsID**: WP-247lGHz6nVNK6cdoKFe6ItVHONVET15IaGPsSXg4u3hfC3Z8ljnYSSVW2b4uez9z6dHIZTF8akJKE7-2Bz6nV-3D-3D
- **docID**: WP-247bWv3MxF9mA2d8A7SSCrbPY7bat7vyykXymFcwgX99YVHSt7TMCujIcfa4aXZ50lzuFvdCY85KCny4CTvH43Zo5zVk6o-2B3MxF-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 10/15/2023
- **dateRaw**: 66762
- **dateISO**: 2023-10-15
- **blobCat**: 20
- **dat**: WP-247DXYaP8NP8CsGH369CKfbbZk6VcNnK0GqrJ6Pw07BZz8QrwvjYSagFja7KoXvTxkm1mTDmi2oN-2BaP8N-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 25

- **dcsID**: WP-247lGHEJ8IAYMyD8Vm3f153n0DqTMmsaUYbubERnPf7jSBq3eOKku4XmXwFVjPRv6pOD6Y2W2Wn6RQ-2BEJ8I-3D-3D
- **docID**: WP-247bWvIxEKeuEqpEf2tzT9nNa7eBSKAoAql2ZMRNrVrNMxMfyKWySAPuXeJ1RXbR6PwxyQCUCIDkbyT7RtzhAlKXEEywWG-2BIxEK-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 9/15/2023
- **dateRaw**: 66732
- **dateISO**: 2023-09-15
- **blobCat**: 20
- **dat**: WP-247DXYLCj084uwCDSDczVjthBCxKpC6OeCyPSNifzFVJR0fWHcEAssU38n4FHFdbPaJs1AiSUK8j-2BLCj0-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 26

- **dcsID**: WP-247lGHTsdDTcwk3oIvkIczRBATfUv7ZqYqJgAvyeSt3hwp5OtrLwIC1cEzo0uP7rytjyzjJakCjauJ-2BTsdD-3D-3D
- **docID**: WP-247bWvX8fxtcaIvASba4cPXp0RBQpVzyMcJcKvSyOnRBEZX0tLZi2QLg8bcC891pkvRMHHFSawtqeFyME3HReh72DN78Es-2BX8fx-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 8/15/2023
- **dateRaw**: 66701
- **dateISO**: 2023-08-15
- **blobCat**: 20
- **dat**: WP-247DXY4hsrxIqIOx12J0GdfTt6gxy9XUgcQhnUfKKLNlpMQZ6jLyaG6hvY1kqrVHVm09Alf4SK4X-2B4hsr-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

### documents 27

- **dcsID**: WP-247lGHibqmKgWK7yX6HPr1x10z6DuOcke0DO1mXxd5zPyVeP8uogyQLoZ259553zclEdoysO0gXUNI-2Bibqm-3D-3D
- **docID**: WP-247bWvmr8G46eS9OB2DrnhpjmNizAEoWy4fKBGB3V91puZS12eKUGYDYRmdvPRjn4JO7wYAMyiDMfCHFJF73IRczUQKoCQ-2Bmr8G-3D-3D
- **docType**: Visit Summary
- **docDesc**: (empty)
- **docExt**: PDF
- **date**: 7/15/2023
- **dateRaw**: 66670
- **dateISO**: 2023-07-15
- **blobCat**: 20
- **dat**: WP-247DXYpyXqYccaSlinkjLXnrvqLGv2owWuIXGN6h3RPd7CzqRCsquIYHMnwlXBBJ9MzoDmeYYSmN-2BpyXq-3D-3D
- **new**: false
- **wasESigned**: false
- **isExpired**: false
- **downloadOnly**: false
- **onlyAllowedPreview**: false
- **pendingRequiredSignatures**: false
- **pendingApprovalStatus**: 0
- **rejectionReasonFreetext**: (empty)

</details>

<details>
<summary><code>mode: concise</code> (1595 chars)</summary>

## documents (27)

| docType | docDesc | docExt | dateISO | new |
| - | - | - | - | - |
| After Visit Summary | (empty) | PDF | 2026-01-10 | true |
| Consent - Procedure | (empty) | HTML | 2025-11-04 | false |
| Insurance Card | Front and back | JPG | 2025-09-18 | false |
| Outside Records | (empty) | TIF | 2025-06-02 | false |
| Visit Summary | (empty) | PDF | 2025-05-15 | false |
| Visit Summary | (empty) | PDF | 2025-04-15 | false |
| Visit Summary | (empty) | PDF | 2025-03-15 | false |
| Visit Summary | (empty) | PDF | 2025-02-15 | false |
| Visit Summary | (empty) | PDF | 2025-01-15 | false |
| Visit Summary | (empty) | PDF | 2024-12-15 | false |
| Visit Summary | (empty) | PDF | 2024-11-15 | false |
| Visit Summary | (empty) | PDF | 2024-10-15 | false |
| Visit Summary | (empty) | PDF | 2024-09-15 | false |
| Visit Summary | (empty) | PDF | 2024-08-15 | false |
| Visit Summary | (empty) | PDF | 2024-07-15 | false |
| Visit Summary | (empty) | PDF | 2024-06-15 | false |
| Visit Summary | (empty) | PDF | 2024-05-15 | false |
| Visit Summary | (empty) | PDF | 2024-04-15 | false |
| Visit Summary | (empty) | PDF | 2024-03-15 | false |
| Visit Summary | (empty) | PDF | 2024-02-15 | false |
| Visit Summary | (empty) | PDF | 2024-01-15 | false |
| Visit Summary | (empty) | PDF | 2023-12-15 | false |
| Visit Summary | (empty) | PDF | 2023-11-15 | false |
| Visit Summary | (empty) | PDF | 2023-10-15 | false |
| Visit Summary | (empty) | PDF | 2023-09-15 | false |
| Visit Summary | (empty) | PDF | 2023-08-15 | false |
| Visit Summary | (empty) | PDF | 2023-07-15 | false |

</details>

<details>
<summary><code>mode: json</code> (17436 chars)</summary>

```json
{
  "documents": [
    {
      "dcsID": "WP-247lGWWk9Lxdg0SKDzBn2KsUFFjbE2WWdRDzOMAQplTj8eeinV5BOeiK7Z3b0EA2P7f3gWOavR7N8C-2BWk9L-3D-3D",
      "docID": "WP-247bWAO21f7r0MSOljRBcK0wD1Fr4EUMnLrHUcwKJZplmwwKFltD8WOaflJDuoy09ZZN2ccSZzzdgGU2d7dxIa8G5j1tII-2BO21f-3D-3D",
      "docType": "After Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "1/10/2026",
      "dateRaw": "67580",
      "dateISO": "2026-01-10",
      "blobCat": "20",
      "dat": "WP-247DXJtL79l9BbrHZBdXfxl5dzxFjpXDd5NtBxbHNdhftPfVP7T7xJVVzRDvJNBZRZHNTzNtDv5r-2BtL79-3D-3D",
      "new": true,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGHNbU5NVYLxbizDZkb5bC1Rh0TfH4B5jI53fIP33yz7jY1lZgrh3EdxVq9TLQ159IjNvsrN9wp-2BNbU5-3D-3D",
      "docID": "WP-247bWvhxs1nHQ7DXYtXxY9vNcHvbellpqFHJup7fcZJLgNBh8L3toZNFAzxTOVNZiBzlUNNXSrL1cdV76xpxWDpR21l3aJ-2Bhxs1-3D-3D",
      "docType": "Consent - Procedure",
      "docDesc": "",
      "docExt": "HTML",
      "date": "11/4/2025",
      "dateRaw": "67513",
      "dateISO": "2025-11-04",
      "blobCat": "3",
      "dat": "WP-247DXYyMC77l7c604zx7vWmoKxl1ZwaGkTHjlIE443HpbyawiFr1da4s0rn9liOC2zNbtqWsSBNP-2ByMC7-3D-3D",
      "new": false,
      "wasESigned": true,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lG2IutpLxCyKoZrJNAMsEXdzZAsMuH35rEOQ6zpd5AYEYxHzloSGcPnFfoYEmvHzhWuo2LNrxgC-2BIutp-3D-3D",
      "docID": "WP-247bWgUCN95rmEsgTfxXIcYOJZX3U0oUTHVhKIAKrjJBEeyURlNLkAciZrlxIi2yHT3RYQaOvfbtiEYszh7XsK2sZr9B6a-2BUCN9-3D-3D",
      "docType": "Insurance Card",
      "docDesc": "Front and back",
      "docExt": "JPG",
      "date": "9/18/2025",
      "dateRaw": "67466",
      "dateISO": "2025-09-18",
      "blobCat": "185",
      "dat": "WP-247DXn7DLrRzX1hnH9RZjlPv7ZrxZXT5NLnTJHJLnjppt9PXZvTFbPnDjvLB1x5JDNBBh3vL953f-2B7DLr-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGnXlgFXxUbNj6dttwnPtuLH7YhDJujpbupRpYFx3mHl7IzphsldnoH9tiVVxKXF3a977mx5vON-2BXlgF-3D-3D",
      "docID": "WP-247bWRf74tftIdDXCbHHqbDxs15fUfdXGjJVUhdtKt5no7l1odB7yVp3Ij9HqZhBgJxrWVp58jRJs5VZ6PBHu9RTmlr12l-2Bf74t-3D-3D",
      "docType": "Outside Records",
      "docDesc": "",
      "docExt": "TIF",
      "date": "6/2/2025",
      "dateRaw": "67358",
      "dateISO": "2025-06-02",
      "blobCat": "20",
      "dat": "WP-247DX2sy0bLJ3gMS8jptDY6K8LzZrCCCinhLpScM2fhXFOI0yvtPJUQKObjtl6s8KbdhLg0WY31x-2Bsy0b-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGYGktNFLaoyWj15zAI4KpNTbsMgmb5HNkyEmp93rgSkS1lz5Ak0Y9TFRIoq2jfVH0IQmjHVP0k-2BGktN-3D-3D",
      "docID": "WP-247bWGSkxTl3MOUYhx11Mu8GrJd7O6q0VDpxGmQOFvVj008IvVxBwkiMRLjJOmu49PfTCAEI7xXlGUYaLPxLS8CaRbphyM-2BSkxT-3D-3D",
      "docType": "Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "5/15/2025",
      "dateRaw": "67340",
      "dateISO": "2025-05-15",
      "blobCat": "20",
      "dat": "WP-247DXH9xVbTLVNZV1jJzp5XnlzFxjrVjfnvD5ddrhXpdH9Xld5ZlH9vFpXXL3z1f199x7vrz3RhD-2B9xVb-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGJVng9tjmd3F0ZtVwLHjMbrTQHnXsVVTS1bfwZPvw33pmPNj0ddDw3r941hNIJBTe9TXOd7FOV-2BVng9-3D-3D",
      "docID": "WP-247bW1lvoPPrAlzFCzx7yF3jOphJWffz6rz78ddz8Vx1k9pHq1PP4VdDaPhJU91Vgh9VAvL7clFfQNhlwlf7INvREzb1yt-2BlvoP-3D-3D",
      "docType": "Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "4/15/2025",
      "dateRaw": "67310",
      "dateISO": "2025-04-15",
      "blobCat": "20",
      "dat": "WP-247DXWuEEpDlLe4q01fnfQYOCLnNTS2cSPfZJAMQs5HL1Gsso7nfpye2obb73kQOEJDntIyI2nxj-2BuEEp-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lG4MArj9TAo8klbHFM4awx7nn2oe6LlPfCCY0VBzTMKCO7RPd66gc1nb3kmMsFxv5ywU8vVFDaW-2BMArj-3D-3D",
      "docID": "WP-247bWmQu5Zx5ikce5bnnS8i8TtXXs0kg5BdxaMgML1V74MKMXnhLKc6M7tH5m4G4pHJjAWiGJjX3qy22JBXpm4S8JJNLca-2BQu5Z-3D-3D",
      "docType": "Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "3/15/2025",
      "dateRaw": "67279",
      "dateISO": "2025-03-15",
      "blobCat": "20",
      "dat": "WP-247DXlzpLjJ7dTD3pFTz3rNDlLDTFnd5JndjjnDLrfdx375ldHFnZxRtV7PhHT1fRxP7bXH5Z7RJ-2BzpLj-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGpHxAHVbEZBHW39rkjPTslfVCdrP4jttYxbpQdVnirfN01vpintlMtB5eVFTSD9fsHFLy7PJQF-2BHxAH-3D-3D",
      "docID": "WP-247bWXj5UFZHSZPxQXn1w3Nh2rDbyJ1bqjFL4b3bABHLwn5ZmdpDGF9ritjpivNTUPBJYtJVSd9H81RXcxj3oZxL05nRw5-2Bj5UF-3D-3D",
      "docType": "Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "2/15/2025",
      "dateRaw": "67251",
      "dateISO": "2025-02-15",
      "blobCat": "20",
      "dat": "WP-247DX086WXfFjmy8afl3ZEYSYZFDN2qg4t1pV8KUcb33tYcUSJftX20ewRDbhgcOgzHh3EGWkTvZ-2B86WX-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGaWK3vjbSAiyprFXaa6uv1pds6MaP5bRGqmsfRndYMiktBjxw8YadpzRQAw67t1VkKuwdvTjGY-2BWK3v-3D-3D",
      "docID": "WP-247bWEeQ7VvRWUOMNnXVYA6KLvHNA2gOjJBRGKECz9tBSYUcJXhB0gAOnDDlI82o71Zd0IOcDrd3yees9VZ96CAqNFJROI-2BeQ7V-3D-3D",
      "docType": "Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "1/15/2025",
      "dateRaw": "67220",
      "dateISO": "2025-01-15",
      "blobCat": "20",
      "dat": "WP-247DXFttHvffJzLnbXxdPdxZt7JNTFzvVJZl3btP9hlnX9xd1JRhDfRnvzTfBxlpBV55dzTLtlXB-2BttHv-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGWyRC8pkmcnTpSDRsRdFsU6ZqMNYckXpfmNzorP5I8IdYwxo4wR7XmBTi3ld28Ux42j6KUB3Js-2ByRC8-3D-3D",
      "docID": "WP-247bWAyt64L8QurPJGppknp5oEYjA6bImk1H7wFP0fZ7gm6HOKvQY8dJh8VZK5fL8AOvOe72KWnNpazJshNxEau1m4bQ8k-2Byt64-3D-3D",
      "docType": "Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "12/15/2024",
      "dateRaw": "67189",
      "dateISO": "2024-12-15",
      "blobCat": "20",
      "dat": "WP-247DXJR4B6pGIiWEct01St99fJpWXml6SsAsgtClYp57LlTyLKD6ym4GkzsLInBlLD9ERSZk0Gim-2BR4B6-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGWjirZMA8CJ1GRSCtbL3o8PMXZUy4cD5EF06PzvBEMbchhqsC8zvqJmWTDfF2230VJSKSC3zMB-2BjirZ-3D-3D",
      "docID": "WP-247bWAjAZVAykWnD0rQEL7PXYKT4594y8IVtwLwQZ7nDEmNWnLcSqKJzmFwiT39ZyG7YRDSWyAfNQH2ohT9NE8LGlFSUc8-2BjAZV-3D-3D",
      "docType": "Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "11/15/2024",
      "dateRaw": "67159",
      "dateISO": "2024-11-15",
      "blobCat": "20",
      "dat": "WP-247DXJgnSrEcAKaWfobEbxTndRkhan4GKuykLWzYv13d3xC36p88UuuATYxYJNvxThgNgzc0gOao-2BgnSr-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGWUXcwhQ8czPhW5jyHL7YQEZUCTaeWh3BARjqNF3gASfuOl8SWrP7W3lQVZHsi8bq096QyBLVa-2BUXcw-3D-3D",
      "docID": "WP-247bWAUb8aHKyO3vpydfWzJFiy0NuShm86NPZax5IlVBqk4BMyfCSAnh5YfTwNpbKiOhqY1gQaV5rWBfGzd1EK6Dy27Gyi-2BUb8a-3D-3D",
      "docType": "Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "10/15/2024",
      "dateRaw": "67128",
      "dateISO": "2024-10-15",
      "blobCat": "20",
      "dat": "WP-247DXJxIJGNW6YgwMt8XQLV11j9gpiRkGEKMCdUt257VVxHCxezEEIOII3w9oN1dJ5HE5EbswQ6U-2BxIJG-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGWFwtjmaW0pBMlEiP31zcAluTNyuOQvX8b4YvdNH6ArwbJGqoAhjaJ8oTPZ3c8Nq5lgui0r1cj-2BFwtj-3D-3D",
      "docID": "WP-247bWAFOfvO8iU3HABEEjnZ1giRIltkmscDHEp8eTlXPsaZYhnAQk29BETI0fT9xakPgtBWG8QNFuzSk7h1xIuVklhaSsi-2BFOfv-3D-3D",
      "docType": "Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "9/15/2024",
      "dateRaw": "67098",
      "dateISO": "2024-09-15",
      "blobCat": "20",
      "dat": "WP-247DXJCVmdC20cWIla16F7pTl5upInW86OmSp2TcrdHFTtWVwxwGe2663oFEvd1vlDYDiDwSmYYq-2BCVmd-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGWwFGoxawgZZLgHHUt9xGOoN2W1KGIJ9nuZHMP5Xua250UriIErNJMdxcvXJA4a780juy2l5Bs-2BwFGo-3D-3D",
      "docID": "WP-247bWA0ZIorw2CntR2rDiNJ5MkK7kcf6qoJjHoJfmp7xEEkfSaz2YUFV9AVtObPjwEqTQY5km0pbD893IzBtmagh8cN6KO-2B0ZIo-3D-3D",
      "docType": "Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "8/15/2024",
      "dateRaw": "67067",
      "dateISO": "2024-08-15",
      "blobCat": "20",
      "dat": "WP-247DXJTGRILMcimIyP2ty3lhtDJGlGBosOgKYXQNmnD5D9dovMN2yYCkeVOHMzZRvrTkzcJU6cKg-2BTGRI-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": ""
    },
    {
      "dcsID": "WP-247lGWh2XxISQ6Zt8PwuXFTfSEDKBhosyczZq7Sop5nNYONuVpkowIpRa7IK79Ph8qpI5FUQU6jh45-2Bh2Xx-3D-3D",
      "docID": "WP-247bWAlMpxiYs8f7sZOeFb1F8oZmhFii0yprYl4gFxdjE2vgvjKC2kr5KPImr5Pl04NwJv8aG29N6boGf3r7yqNERV4UWw-2BlMpx-3D-3D",
      "docType": "Visit Summary",
      "docDesc": "",
      "docExt": "PDF",
      "date": "7/15/2024",
      "dateRaw": "67036",
      "dateISO": "2024-07-15",
      "blobCat": "20",
      "dat": "WP-247DXJiTujIQiS8gH2129j1NVXKzMJ8S4gAyhIla5d3BTpOPGzcWC4OyN6zW5pTvfZuRcbAqW6G2-2BiTuj-3D-3D",
      "new": false,
      "wasESigned": false,
      "isExpired": false,
      "downloadOnly": false,
      "onlyAllowedPreview": false,
      "pendingRequiredSignatures": false,
      "pendingApprovalStatus": 0,
      "rejectionReasonFr
… (truncated; 9602 more characters)
```

</details>

---

### `get_upcoming_orders`

Standing/upcoming orders — labs, imaging and procedures the care team has ordered.

<details>
<summary><code>mode: raw</code> (557 chars)</summary>

```json
{
  "orderGroupList": {},
  "orderList": {
    "ORD-001": {
      "orderName": "Lipid Panel",
      "orderType": "Lab",
      "status": "Ordered",
      "orderedDate": "01/10/2026",
      "orderedByProvider": "Julius Hibbert, MD",
      "facilityName": "Springfield General Hospital"
    },
    "ORD-002": {
      "orderName": "HbA1c",
      "orderType": "Lab",
      "status": "Ordered",
      "orderedDate": "01/10/2026",
      "orderedByProvider": "Julius Hibbert, MD",
      "facilityName": "Springfield General Hospital"
    }
  },
  "providerList": {
    "PROV-HIBBERT": {
      "name": "Julius Hibbert, MD",
      "providerId": "PROV-HIBBERT"
    }
  },
  "upcomingOrdersSettings": {
    "canHideOrUnhideReminders": false
  }
}
```

</details>

<details>
<summary><code>mode: standard</code> (381 chars)</summary>

## orderList (2)

| orderName | orderType | status | orderedDate | orderedByProvider | facilityName | providerName |
| - | - | - | - | - | - | - |
| Lipid Panel | Lab | Ordered | 01/10/2026 | Julius Hibbert, MD | Springfield General Hospital | (none) |
| HbA1c | Lab | Ordered | 01/10/2026 | Julius Hibbert, MD | Springfield General Hospital | (none) |

## orderGroupList

(empty)

</details>

<details>
<summary><code>mode: concise</code> (353 chars)</summary>

## orderList (2)

| orderName | orderType | status | orderedDate | orderedByProvider | facilityName | providerName |
| - | - | - | - | - | - | - |
| Lipid Panel | Lab | Ordered | 01/10/2026 | Julius Hibbert, MD | Springfield General Hospital | (none) |
| HbA1c | Lab | Ordered | 01/10/2026 | Julius Hibbert, MD | Springfield General Hospital | (none) |

</details>

<details>
<summary><code>mode: json</code> (427 chars)</summary>

```json
{
  "orderList": [
    {
      "orderName": "Lipid Panel",
      "orderType": "Lab",
      "status": "Ordered",
      "orderedDate": "01/10/2026",
      "orderedByProvider": "Julius Hibbert, MD",
      "facilityName": "Springfield General Hospital",
      "providerName": null
    },
    {
      "orderName": "HbA1c",
      "orderType": "Lab",
      "status": "Ordered",
      "orderedDate": "01/10/2026",
      "orderedByProvider": "Julius Hibbert, MD",
      "facilityName": "Springfield General Hospital",
      "providerName": null
    }
  ],
  "orderGroupList": {}
}
```

</details>

---

### `get_questionnaires`

Open and completed questionnaires / health assessments.

<details>
<summary><code>mode: raw</code> (1634 chars)</summary>

```json
{
  "assignedQuestionnaires": [
    {
      "dueDateISO": "2026-04-15",
      "apptDateISO": "2026-04-22",
      "isHistory": false,
      "seriesData": {
        "seriesName": "",
        "pastResponses": [],
        "isSeriesForSurgery": false,
        "surgeryData": {
          "provider": "",
          "procedureName": "",
          "procedureDateISO": "",
          "laterality": ""
        },
        "assigningEncounterIdentifier": "",
        "isSeriesForToDo": false
      },
      "hxData": {
        "hxContext": "",
        "hxContextID": ""
      },
      "displayNameOverride": "",
      "isTravelScreening": false,
      "isProxyAccessing": false,
      "context": {
        "contextType": 0,
        "contextIdentifier": "",
        "extraContextInfo": {
          "ltkID": "",
          "ltkInstant": "",
          "larID": "",
          "cjnID": "",
          "isPreadmission": false,
          "rshID": ""
        }
      },
      "questionnaire": {
        "type": 0,
        "filterType": "",
        "isContextSpecific": false,
        "preText": "Please finish this before your visit with Dr. Hibbert.",
        "postText": "",
        "isPreTextSmartText": false,
        "isPostTextSmartText": false,
        "status": 0,
        "rootName": "Annual Health Risk Assessment",
        "id": "QNR-1041",
        "name": "Annual Health Risk Assessment"
      }
    }
  ],
  "optionalQuestionnaires": [
    {
      "description": "Tell us how you have been feeling over the past two weeks.",
      "disablePastResponse": false,
      "context": {
        "contextType": 0,
        "contextIdentifier": "",
        "extraContextInfo": {
          "ltkID": "",
          "ltkInstant": "",
          "larID": "",
          "cjnID": "",
          "isPreadmission": false,
          "rshID": "",
          "from": ""
        }
      },
      "questionnaire": {
        "type": 0,
        "isContextSpecific": false,
        "preText": "",
        "postText": "",
        "isPreTextSmartText": false,
        "isPostTextSmartText": false,
        "status": 0,
        "rootName": "Mood and Wellbeing Check-In",
        "id": "QNR-2088",
        "name": "Mood and Wellbeing Check-In"
      }
    }
  ],
  "questionnaireContextLists": [],
  "completedQuestionnaires": [],
  "showSeriesText": false,
  "showBackButton": false,
  "callingApp": 0,
  "showPretext": false,
  "messageQnrExpired": false,
  "sourceActivity": 0
}
```

</details>

<details>
<summary><code>mode: standard</code> (1957 chars)</summary>

## assignedQuestionnaires (1)

### assignedQuestionnaires 1

- **dueDateISO**: 2026-04-15
- **apptDateISO**: 2026-04-22
- **isHistory**: false

#### seriesData

- **seriesName**: (empty)
- **pastResponses**: (none)
- **isSeriesForSurgery**: false

##### surgeryData

- **provider**: (empty)
- **procedureName**: (empty)
- **procedureDateISO**: (empty)
- **laterality**: (empty)
- **assigningEncounterIdentifier**: (empty)
- **isSeriesForToDo**: false

#### hxData

- **hxContext**: (empty)
- **hxContextID**: (empty)
- **displayNameOverride**: (empty)
- **isTravelScreening**: false

#### context

- **contextType**: 0
- **contextIdentifier**: (empty)

##### extraContextInfo

- **ltkID**: (empty)
- **ltkInstant**: (empty)
- **larID**: (empty)
- **cjnID**: (empty)
- **isPreadmission**: false
- **rshID**: (empty)

#### questionnaire

- **type**: 0
- **isContextSpecific**: false
- **preText**: Please finish this before your visit with Dr. Hibbert.
- **postText**: (empty)
- **isPreTextSmartText**: false
- **isPostTextSmartText**: false
- **status**: 0
- **rootName**: Annual Health Risk Assessment
- **id**: QNR-1041
- **name**: Annual Health Risk Assessment
- **filterType**: (empty)

## optionalQuestionnaires (1)

### optionalQuestionnaires 1

- **description**: Tell us how you have been feeling over the past two weeks.

#### context

- **contextType**: 0
- **contextIdentifier**: (empty)

##### extraContextInfo

- **ltkID**: (empty)
- **ltkInstant**: (empty)
- **larID**: (empty)
- **cjnID**: (empty)
- **isPreadmission**: false
- **rshID**: (empty)
- **from**: (empty)

#### questionnaire

- **type**: 0
- **isContextSpecific**: false
- **preText**: (empty)
- **postText**: (empty)
- **isPreTextSmartText**: false
- **isPostTextSmartText**: false
- **status**: 0
- **rootName**: Mood and Wellbeing Check-In
- **id**: QNR-2088
- **name**: Mood and Wellbeing Check-In

- **questionnaireContextLists**: (none)
- **completedQuestionnaires**: (none)

</details>

<details>
<summary><code>mode: concise</code> (538 chars)</summary>

## assignedQuestionnaires (1)

### assignedQuestionnaires 1

- **dueDateISO**: 2026-04-15
- **displayNameOverride**: (empty)

#### questionnaire

- **id**: QNR-1041
- **name**: Annual Health Risk Assessment
- **status**: 0

## optionalQuestionnaires (1)

### optionalQuestionnaires 1

- **description**: Tell us how you have been feeling over the past two weeks.

#### questionnaire

- **id**: QNR-2088
- **name**: Mood and Wellbeing Check-In
- **status**: 0

- **questionnaireContextLists**: (none)
- **completedQuestionnaires**: (none)

</details>

<details>
<summary><code>mode: json</code> (1455 chars)</summary>

```json
{
  "assignedQuestionnaires": [
    {
      "dueDateISO": "2026-04-15",
      "apptDateISO": "2026-04-22",
      "isHistory": false,
      "seriesData": {
        "seriesName": "",
        "pastResponses": [],
        "isSeriesForSurgery": false,
        "surgeryData": {
          "provider": "",
          "procedureName": "",
          "procedureDateISO": "",
          "laterality": ""
        },
        "assigningEncounterIdentifier": "",
        "isSeriesForToDo": false
      },
      "hxData": {
        "hxContext": "",
        "hxContextID": ""
      },
      "displayNameOverride": "",
      "isTravelScreening": false,
      "context": {
        "contextType": 0,
        "contextIdentifier": "",
        "extraContextInfo": {
          "ltkID": "",
          "ltkInstant": "",
          "larID": "",
          "cjnID": "",
          "isPreadmission": false,
          "rshID": ""
        }
      },
      "questionnaire": {
        "type": 0,
        "isContextSpecific": false,
        "preText": "Please finish this before your visit with Dr. Hibbert.",
        "postText": "",
        "isPreTextSmartText": false,
        "isPostTextSmartText": false,
        "status": 0,
        "rootName": "Annual Health Risk Assessment",
        "id": "QNR-1041",
        "name": "Annual Health Risk Assessment",
        "filterType": ""
      }
    }
  ],
  "optionalQuestionnaires": [
    {
      "description": "Tell us how you have been feeling over the past two weeks.",
      "context": {
        "contextType": 0,
        "contextIdentifier": "",
        "extraContextInfo": {
          "ltkID": "",
          "ltkInstant": "",
          "larID": "",
          "cjnID": "",
          "isPreadmission": false,
          "rshID": "",
          "from": ""
        }
      },
      "questionnaire": {
        "type": 0,
        "isContextSpecific": false,
        "preText": "",
        "postText": "",
        "isPreTextSmartText": false,
        "isPostTextSmartText": false,
        "status": 0,
        "rootName": "Mood and Wellbeing Check-In",
        "id": "QNR-2088",
        "name": "Mood and Wellbeing Check-In"
      }
    }
  ],
  "questionnaireContextLists": [],
  "completedQuestionnaires": []
}
```

</details>

---

### `get_care_journeys`

Care journeys and care plans.

<details>
<summary><code>mode: raw</code> (228 chars)</summary>

```json
{
  "careJourneys": [
    {
      "id": "CJ-001",
      "name": "Weight Management Program",
      "description": "Comprehensive program including dietary counseling, exercise plan, and regular check-ins",
      "status": "Active",
      "providerName": "Julius Hibbert, MD"
    }
  ]
}
```

</details>

<details>
<summary><code>mode: standard</code> (264 chars)</summary>

## careJourneys (1)

### careJourneys 1

- **id**: CJ-001
- **name**: Weight Management Program
- **description**: Comprehensive program including dietary counseling, exercise plan, and regular check-ins
- **status**: Active
- **providerName**: Julius Hibbert, MD

</details>

<details>
<summary><code>mode: concise</code> (264 chars)</summary>

## careJourneys (1)

### careJourneys 1

- **id**: CJ-001
- **name**: Weight Management Program
- **description**: Comprehensive program including dietary counseling, exercise plan, and regular check-ins
- **status**: Active
- **providerName**: Julius Hibbert, MD

</details>

<details>
<summary><code>mode: json</code> (228 chars)</summary>

```json
{
  "careJourneys": [
    {
      "id": "CJ-001",
      "name": "Weight Management Program",
      "description": "Comprehensive program including dietary counseling, exercise plan, and regular check-ins",
      "status": "Active",
      "providerName": "Julius Hibbert, MD"
    }
  ]
}
```

</details>

---

### `get_activity_feed`

Recent account activity feed items.

<details>
<summary><code>mode: raw</code> (3220 chars)</summary>

```json
{
  "singleItemFeedViewModels": [
    {
      "eptId": "EPT-HOMER",
      "displayName": "Homer",
      "photoUrl": "",
      "tabColor": 0,
      "zeroStateIconKey": "",
      "isSelected": true,
      "feedItems": [
        {
          "phone": "",
          "smsActive": false,
          "allTextEnabled": false,
          "email": "",
          "allEmailEnabled": false,
          "canEditInfo": false,
          "displayText": "New Lab Results Available",
          "type": "TestResult",
          "defaultType": "TestResult",
          "groupCount": 0,
          "priority": 0,
          "priorityInstant": 1768041000000,
          "iconKey": "",
          "subiconKey": "",
          "shouldShowWatermark": false,
          "primaryAction": {
            "uriId": "",
            "uri": "/app/test-results",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "secondaryAction": {
            "uriId": "",
            "uri": "",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "tertiaryAction": {
            "uriId": "",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "defaultAction": {
            "uriId": "",
            "uri": "/app/test-results",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "identifier": "FEED-001",
          "topicId": 0,
          "isH2GEnabled": false
        },
        {
          "phone": "",
          "smsActive": false,
          "allTextEnabled": false,
          "email": "",
          "allEmailEnabled": false,
          "canEditInfo": false,
          "displayText": "Annual Physical with Dr. Hibbert on April 15, 2026 at 9:00 AM",
          "type": "Appointment",
          "defaultType": "Appointment",
          "groupCount": 0,
          "priority": 0,
          "priorityInstant": 1775638800000,
          "iconKey": "",
          "subiconKey": "",
          "shouldShowWatermark": false,
          "primaryAction": {
            "uriId": "",
            "uri": "/Visits",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "secondaryAction": {
            "uriId": "",
            "uri": "",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "tertiaryAction": {
            "uriId": "",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "defaultAction": {
            "uriId": "",
            "uri": "/Visits",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "identifier": "FEED-002",
          "topicId": 0,
          "isH2GEnabled": false
        },
        {
          "phone": "",
          "smsActive": false,
          "allTextEnabled": false,
          "email": "",
          "allEmailEnabled": false,
          "canEditInfo": false,
          "displayText": "New Message from Dr. Hibbert",
          "type": "Message",
          "defaultType": "Message",
          "groupCount": 0,
          "priority": 0,
          "priorityInstant": 1768118400000,
          "iconKey": "",
          "subiconKey": "",
          "shouldShowWatermark": false,
          "primaryAction": {
            "uriId": "",
            "uri": "/app/communication-center",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "secondaryAction": {
            "uriId": "",
            "uri": "",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "tertiaryAction": {
            "uriId": "",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "defaultAction": {
            "uriId": "",
            "uri": "/app/communication-center",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "identifier": "FEED-003",
          "topicId": 0,
          "isH2GEnabled": false
        }
      ]
    }
  ],
  "linkedAccountsViewModel": {
    "externalAlertWidget": {
      "hasAlerts": false,
      "isLoadingFailed": false,
      "patientIndex": 0,
      "linkType": 0,
      "canAccessManageMyAccounts": false,
      "skipSignup": false,
      "isWaitingForResponse": false
    },
    "externalAlertsList": [],
    "noActionCommunityList": [],
    "inActiveCommunityList": [],
    "subjectName": "",
    "isNonPatient": false
  }
}
```

</details>

<details>
<summary><code>mode: standard</code> (1429 chars)</summary>

## singleItemFeedViewModels (1)

### singleItemFeedViewModels 1

- **displayName**: Homer
- **eptId**: EPT-HOMER

#### feedItems (3)

##### feedItems 1

- **identifier**: FEED-001
- **displayText**: New Lab Results Available
- **titleDisplayText**: (none)
- **announcementBody**: (none)
- **type**: TestResult
- **defaultType**: TestResult
- **topicId**: 0
- **priority**: 0
- **priorityInstant**: 1768041000000
- **priorityInstantISO**: 2026-01-10T10:30:00.000Z
- **groupCount**: 0

###### primaryAction

- **uriDisplayText**: (empty)

##### feedItems 2

- **identifier**: FEED-002
- **displayText**: Annual Physical with Dr. Hibbert on April 15, 2026 at 9:00 AM
- **titleDisplayText**: (none)
- **announcementBody**: (none)
- **type**: Appointment
- **defaultType**: Appointment
- **topicId**: 0
- **priority**: 0
- **priorityInstant**: 1775638800000
- **priorityInstantISO**: 2026-04-08T09:00:00.000Z
- **groupCount**: 0

###### primaryAction

- **uriDisplayText**: (empty)

##### feedItems 3

- **identifier**: FEED-003
- **displayText**: New Message from Dr. Hibbert
- **titleDisplayText**: (none)
- **announcementBody**: (none)
- **type**: Message
- **defaultType**: Message
- **topicId**: 0
- **priority**: 0
- **priorityInstant**: 1768118400000
- **priorityInstantISO**: 2026-01-11T08:00:00.000Z
- **groupCount**: 0

###### primaryAction

- **uriDisplayText**: (empty)

- **todayItems**: (none)
- **forYouItems**: (none)

</details>

<details>
<summary><code>mode: concise</code> (549 chars)</summary>

## singleItemFeedViewModels (1)

### singleItemFeedViewModels 1

- **displayName**: Homer

#### feedItems (3)

##### feedItems 1

- **displayText**: New Lab Results Available
- **priorityInstantISO**: 2026-01-10T10:30:00.000Z

##### feedItems 2

- **displayText**: Annual Physical with Dr. Hibbert on April 15, 2026 at 9:00 AM
- **priorityInstantISO**: 2026-04-08T09:00:00.000Z

##### feedItems 3

- **displayText**: New Message from Dr. Hibbert
- **priorityInstantISO**: 2026-01-11T08:00:00.000Z

- **todayItems**: (none)
- **forYouItems**: (none)

</details>

<details>
<summary><code>mode: json</code> (1119 chars)</summary>

```json
{
  "singleItemFeedViewModels": [
    {
      "displayName": "Homer",
      "eptId": "EPT-HOMER",
      "feedItems": [
        {
          "identifier": "FEED-001",
          "displayText": "New Lab Results Available",
          "titleDisplayText": null,
          "announcementBody": null,
          "type": "TestResult",
          "defaultType": "TestResult",
          "topicId": 0,
          "priority": 0,
          "priorityInstant": 1768041000000,
          "priorityInstantISO": "2026-01-10T10:30:00.000Z",
          "groupCount": 0,
          "primaryAction": {
            "uriDisplayText": ""
          }
        },
        {
          "identifier": "FEED-002",
          "displayText": "Annual Physical with Dr. Hibbert on April 15, 2026 at 9:00 AM",
          "titleDisplayText": null,
          "announcementBody": null,
          "type": "Appointment",
          "defaultType": "Appointment",
          "topicId": 0,
          "priority": 0,
          "priorityInstant": 1775638800000,
          "priorityInstantISO": "2026-04-08T09:00:00.000Z",
          "groupCount": 0,
          "primaryAction": {
            "uriDisplayText": ""
          }
        },
        {
          "identifier": "FEED-003",
          "displayText": "New Message from Dr. Hibbert",
          "titleDisplayText": null,
          "announcementBody": null,
          "type": "Message",
          "defaultType": "Message",
          "topicId": 0,
          "priority": 0,
          "priorityInstant": 1768118400000,
          "priorityInstantISO": "2026-01-11T08:00:00.000Z",
          "groupCount": 0,
          "primaryAction": {
            "uriDisplayText": ""
          }
        }
      ],
      "todayItems": [],
      "forYouItems": []
    }
  ]
}
```

</details>

---

### `get_education_materials`

Patient education materials assigned by the care team.

<details>
<summary><code>mode: raw</code> (862 chars)</summary>

```json
[
  {
    "elementId": "EDU-001",
    "displayName": "Heart Health: What You Need to Know",
    "assignedDate": "01/10/2026",
    "eduKey": "EDU-KEY-001",
    "numTopics": 3,
    "numPoints": 12,
    "isAdmitted": false,
    "encounterContext": 0,
    "wasAssignedThisVisit": false,
    "canUserTrackUnderstanding": true,
    "numPagesReviewed": 0,
    "numPagesUnderstood": 0,
    "numPagesQuestions": 0,
    "thumbnailImage": "",
    "thumbnailImageBlobToken": "",
    "thumbnailIcon": 0,
    "tvSupported": false,
    "removeThumbnails": false
  },
  {
    "elementId": "EDU-002",
    "displayName": "Managing Your Cholesterol",
    "assignedDate": "01/10/2026",
    "eduKey": "EDU-KEY-002",
    "numTopics": 2,
    "numPoints": 8,
    "isAdmitted": false,
    "encounterContext": 0,
    "wasAssignedThisVisit": false,
    "canUserTrackUnderstanding": true,
    "numPagesReviewed": 0,
    "numPagesUnderstood": 0,
    "numPagesQuestions": 0,
    "thumbnailImage": "",
    "thumbnailImageBlobToken": "",
    "thumbnailIcon": 0,
    "tvSupported": false,
    "removeThumbnails": false
  }
]
```

</details>

<details>
<summary><code>mode: standard</code> (391 chars)</summary>

## items (2)

| displayName | assignedDate | elementId | eduKey | numTopics | wasAssignedThisVisit | numPagesReviewed | numPagesUnderstood | numPagesQuestions |
| - | - | - | - | - | - | - | - | - |
| Heart Health: What You Need to Know | 01/10/2026 | EDU-001 | EDU-KEY-001 | 3 | false | 0 | 0 | 0 |
| Managing Your Cholesterol | 01/10/2026 | EDU-002 | EDU-KEY-002 | 2 | false | 0 | 0 | 0 |

</details>

<details>
<summary><code>mode: concise</code> (151 chars)</summary>

## items (2)

| displayName | assignedDate |
| - | - |
| Heart Health: What You Need to Know | 01/10/2026 |
| Managing Your Cholesterol | 01/10/2026 |

</details>

<details>
<summary><code>mode: json</code> (463 chars)</summary>

```json
[
  {
    "displayName": "Heart Health: What You Need to Know",
    "assignedDate": "01/10/2026",
    "elementId": "EDU-001",
    "eduKey": "EDU-KEY-001",
    "numTopics": 3,
    "wasAssignedThisVisit": false,
    "numPagesReviewed": 0,
    "numPagesUnderstood": 0,
    "numPagesQuestions": 0
  },
  {
    "displayName": "Managing Your Cholesterol",
    "assignedDate": "01/10/2026",
    "elementId": "EDU-002",
    "eduKey": "EDU-KEY-002",
    "numTopics": 2,
    "wasAssignedThisVisit": false,
    "numPagesReviewed": 0,
    "numPagesUnderstood": 0,
    "numPagesQuestions": 0
  }
]
```

</details>

---

### `get_ehi_export`

Electronic Health Information export templates this instance offers.

<details>
<summary><code>mode: raw</code> (524 chars)</summary>

```json
{
  "isNoBuildEhie": false,
  "existingEHIE": false,
  "ehieTemplates": [
    {
      "description": "Complete export of all health information",
      "hideAdditionalComments": false,
      "name": "Full Health Record",
      "id": "EHI-001"
    }
  ],
  "__Status": "",
  "__UpdateableSettings": {
    "maxThrottleConnections": 0,
    "connectionReleaseDelay": 0,
    "virtualQueueLoadThreshold": 0,
    "virtualQueuePopDelay": 0,
    "virtualQueueSize": 0,
    "isVirtualQueueEnabled": false,
    "lastDynamicSettingsUpdate": {
      "CredentialSettings": "",
      "LicenseSettings": "",
      "MyChartCentralSettings": "",
      "ServerStatusSettings": ""
    }
  }
}
```

</details>

<details>
<summary><code>mode: standard</code> (195 chars)</summary>

- **existingEHIE**: false
- **isNoBuildEhie**: false

## ehieTemplates (1)

| name | description | id |
| - | - | - |
| Full Health Record | Complete export of all health information | EHI-001 |

</details>

<details>
<summary><code>mode: concise</code> (122 chars)</summary>

## ehieTemplates (1)

| name | description |
| - | - |
| Full Health Record | Complete export of all health information |

</details>

<details>
<summary><code>mode: json</code> (165 chars)</summary>

```json
{
  "existingEHIE": false,
  "isNoBuildEhie": false,
  "ehieTemplates": [
    {
      "name": "Full Health Record",
      "description": "Complete export of all health information",
      "id": "EHI-001"
    }
  ]
}
```

</details>

---

### `get_requested_records`

Record releases MyChart is preparing or holding for the patient: EHI exports (type "EHI"), "download my record" packages (type "VDT") and releases sent to a third party. This is the status poll for request_ehi_export — read statusName, and download it with download_requested_record once it is Available.

<details>
<summary><code>mode: raw</code> (792 chars)</summary>

```json
{
  "pendingReleases": [],
  "currentReleases": [
    {
      "releaseId": "REL-EHI-001",
      "documentId": "DOC-EHI-001",
      "packageName": "EHI Export.zip",
      "title": null,
      "description": "Complete export of all health information",
      "type": "EHI",
      "status": "2",
      "requestDate": "01/14/2026",
      "requester": "Homer Simpson",
      "recipient": "",
      "expireDateAndTime": "02/13/2026 11:59 PM",
      "isEncrypted": true,
      "password": "KX7F2QJ9",
      "isDownloadable": null
    }
  ],
  "pastReleases": [
    {
      "releaseId": "REL-VDT-001",
      "documentId": "DOC-VDT-001",
      "packageName": "Visit Records.zip",
      "title": "",
      "description": "Download my record",
      "type": "VDT",
      "status": "4",
      "requestDate": "09/02/2025",
      "requester": "Homer Simpson",
      "recipient": "",
      "expireDateAndTime": "10/02/2025 11:59 PM",
      "isEncrypted": false,
      "password": "",
      "isDownloadable": false
    }
  ],
  "isNotify": false,
  "hideDownloadWarning": false
}
```

</details>

<details>
<summary><code>mode: standard</code> (1038 chars)</summary>

- **pendingReleases**: (none)

## currentReleases (1)

| releaseId | documentId | packageName | title | description | type | status | statusName | requestDate | requester | recipient | expireDateAndTime | isEncrypted | password | isDownloadable |
| - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| REL-EHI-001 | DOC-EHI-001 | EHI Export.zip | (none) | Complete export of all health information | EHI | 2 | Available | 01/14/2026 | Homer Simpson | (empty) | 02/13/2026 11:59 PM | true | KX7F2QJ9 | (none) |

## pastReleases (1)

| releaseId | documentId | packageName | title | description | type | status | statusName | requestDate | requester | recipient | expireDateAndTime | isEncrypted | password | isDownloadable |
| - | - | - | - | - | - | - | - | - | - | - | - | - | - | - |
| REL-VDT-001 | DOC-VDT-001 | Visit Records.zip | (empty) | Download my record | VDT | 4 | Expired | 09/02/2025 | Homer Simpson | (empty) | 10/02/2025 11:59 PM | false | (empty) | false |
- **isNotify**: false
- **hideDownloadWarning**: false

</details>

<details>
<summary><code>mode: concise</code> (576 chars)</summary>

- **pendingReleases**: (none)

## currentReleases (1)

| releaseId | packageName | type | statusName | requestDate | expireDateAndTime | isDownloadable | isEncrypted |
| - | - | - | - | - | - | - | - |
| REL-EHI-001 | EHI Export.zip | EHI | Available | 01/14/2026 | 02/13/2026 11:59 PM | (none) | true |

## pastReleases (1)

| releaseId | packageName | type | statusName | requestDate | expireDateAndTime | isDownloadable | isEncrypted |
| - | - | - | - | - | - | - | - |
| REL-VDT-001 | Visit Records.zip | VDT | Expired | 09/02/2025 | 10/02/2025 11:59 PM | false | false |

</details>

<details>
<summary><code>mode: json</code> (840 chars)</summary>

```json
{
  "pendingReleases": [],
  "currentReleases": [
    {
      "releaseId": "REL-EHI-001",
      "documentId": "DOC-EHI-001",
      "packageName": "EHI Export.zip",
      "title": null,
      "description": "Complete export of all health information",
      "type": "EHI",
      "status": "2",
      "statusName": "Available",
      "requestDate": "01/14/2026",
      "requester": "Homer Simpson",
      "recipient": "",
      "expireDateAndTime": "02/13/2026 11:59 PM",
      "isEncrypted": true,
      "password": "KX7F2QJ9",
      "isDownloadable": null
    }
  ],
  "pastReleases": [
    {
      "releaseId": "REL-VDT-001",
      "documentId": "DOC-VDT-001",
      "packageName": "Visit Records.zip",
      "title": "",
      "description": "Download my record",
      "type": "VDT",
      "status": "4",
      "statusName": "Expired",
      "requestDate": "09/02/2025",
      "requester": "Homer Simpson",
      "recipient": "",
      "expireDateAndTime": "10/02/2025 11:59 PM",
      "isEncrypted": false,
      "password": "",
      "isDownloadable": false
    }
  ],
  "isNotify": false,
  "hideDownloadWarning": false
}
```

</details>

---

### `get_linked_accounts`

MyChart accounts at other organizations that are linked to this one.

<details>
<summary><code>mode: raw</code> (1828 chars)</summary>

```json
{
  "IsConsentNeeded": false,
  "HideAskLater": false,
  "HasSearchableOrgs": false,
  "OrgList": {
    "ORG-SHELBYVILLE": {
      "OrganizationName": "Shelbyville Medical Center",
      "OrganizationId": "",
      "CELocationId": "",
      "RelatedOrganizations": null,
      "HasChildOrgs": false,
      "LinkType": 0,
      "LogoUrl": "",
      "TermsAndConditionsUrl": "",
      "ProxyTermsAndConditionsUrl": "",
      "UserActionStatus": 0,
      "IsDisabled": false,
      "ShowSignup": false,
      "ShowSignUpUnavailableMessage": false,
      "Accept": false,
      "UserMyChartStatus": 0,
      "CanScheduleCrossOrgVideoVisit": false,
      "IsSSO": false,
      "IncompleteH2GSetup": false,
      "LastEncounterDetail": {
        "Patient": "Homer Jay Simpson",
        "Physician": "Nick Riviera, MD",
        "Department": "Springfield General Hospital Radiology",
        "Date": "Sep 15, 2025",
        "Time": "3:00 PM"
      },
      "LastAccessTokenDateTime": null,
      "DisplayAutoRefresh": false,
      "DisplayAddress": [],
      "ShowUnavailableMsg": false,
      "CurrentlyLoadingDxrData": false,
      "ErrorLoadingDxrData": false,
      "CanJump": false,
      "HiddenFromMyChart": 0,
      "CanCreateCELink": false,
      "InProgressOrgNotSeen": false,
      "LinkErrorCode": "",
      "HasValidRefreshToken": false,
      "IsWithinThrottlingTime": false,
      "ShouldRemindForUpdate": false,
      "ShowInRefreshBanner": false,
      "IsInvalidCeLink": false,
      "InvalidLinkReason": 0,
      "InvalidLinkRetryDate": "",
      "IsMyChartCentral": false,
      "IdentityRelationship": 0,
      "H2GRemoteAuthLinkWorkflow": 0,
      "ShouldDisableLink": false,
      "ErrorMessage": null,
      "DisclaimerOverride": false,
      "NeedCeAuth": false,
      "IsPPOC": false,
      "PayerOrgDetails": {
        "IsPayerOnly": false,
        "IsPayvider": false,
        "IsPayer": false,
        "IsPayerLicensedForMyChart": false,
        "PayerChildWebsiteName": "",
        "PayerCvgLogo": "",
        "PayerCvgToken": "",
        "PayerCvgName": "",
        "PayerCvgLogoMagicId": ""
      },
      "NewSubjectList": null
    }
  },
  "AutoQueryList": {},
  "Spotlight": [],
  "H2GHasBeenViewed": false,
  "CEOptOut": false,
  "IsNPP": false,
  "InProgressList": {},
  "FhirUpdateFrequency": 0,
  "FhirSessionThrottlingTime": 0,
  "IsSelfVerified": false,
  "ForwardedLinks": [],
  "HomeOrgName": ""
}
```

</details>

<details>
<summary><code>mode: standard</code> (721 chars)</summary>

- **HomeOrgName**: (empty)
- **CEOptOut**: false
- **ForwardedLinks**: (none)

## OrgList (1)

### OrgList 1

- **OrganizationName**: Shelbyville Medical Center

#### LastEncounterDetail

- **Patient**: Homer Jay Simpson
- **Physician**: Nick Riviera, MD
- **Department**: Springfield General Hospital Radiology
- **Date**: Sep 15, 2025
- **Time**: 3:00 PM
- **OrganizationId**: (empty)
- **LinkType**: 0
- **UserActionStatus**: 0
- **UserMyChartStatus**: 0
- **DisplayAddress**: (none)
- **LastAccessTokenDateTime**: (none)
- **IsDisabled**: false
- **IsInvalidCeLink**: false
- **InvalidLinkReason**: 0
- **InvalidLinkRetryDate**: (empty)
- **ErrorMessage**: (none)
- **NeedCeAuth**: false
- **LinkErrorCode**: (empty)

</details>

<details>
<summary><code>mode: concise</code> (278 chars)</summary>

## OrgList (1)

### OrgList 1

- **OrganizationName**: Shelbyville Medical Center

#### LastEncounterDetail

- **Patient**: Homer Jay Simpson
- **Physician**: Nick Riviera, MD
- **Department**: Springfield General Hospital Radiology
- **Date**: Sep 15, 2025
- **Time**: 3:00 PM

</details>

<details>
<summary><code>mode: json</code> (571 chars)</summary>

```json
{
  "HomeOrgName": "",
  "CEOptOut": false,
  "ForwardedLinks": [],
  "OrgList": [
    {
      "OrganizationName": "Shelbyville Medical Center",
      "LastEncounterDetail": {
        "Patient": "Homer Jay Simpson",
        "Physician": "Nick Riviera, MD",
        "Department": "Springfield General Hospital Radiology",
        "Date": "Sep 15, 2025",
        "Time": "3:00 PM"
      },
      "OrganizationId": "",
      "LinkType": 0,
      "UserActionStatus": 0,
      "UserMyChartStatus": 0,
      "DisplayAddress": [],
      "LastAccessTokenDateTime": null,
      "IsDisabled": false,
      "IsInvalidCeLink": false,
      "InvalidLinkReason": 0,
      "InvalidLinkRetryDate": "",
      "ErrorMessage": null,
      "NeedCeAuth": false,
      "LinkErrorCode": ""
    }
  ]
}
```

</details>

---

### `get_emergency_contacts`

Emergency contacts on file.

<details>
<summary><code>mode: raw</code> (2177 chars)</summary>

```json
{
  "isViewOnly": false,
  "hideEmergencyContacts": false,
  "contacts": [
    {
      "id": "EC-1",
      "formattedName": "Marge Simpson",
      "relationToPatient": {
        "name": "Spouse",
        "labelText": "Spouse",
        "isInactive": false
      },
      "isPrimaryContact": true,
      "isLinkedToOtherPatient": false,
      "isHCA": false,
      "isAddressLinkedToPatient": false,
      "contactInformation": {
        "address": {
          "street": "742 Evergreen Terrace",
          "city": "Springfield",
          "county": {
            "number": "",
            "title": "",
            "isInactive": false
          },
          "state": {
            "number": "",
            "title": "NT",
            "abbreviation": "NT",
            "isInactive": false
          },
          "zip": "49007",
          "country": {
            "number": "1",
            "title": "United States of America",
            "isInactive": false
          },
          "houseNumber": "",
          "district": {
            "number": "",
            "abbreviation": "",
            "isInactive": false
          },
          "formattedValues": [
            "742 Evergreen Terrace",
            "Springfield, NT 49007"
          ],
          "allowArbitraryInput": true,
          "allowDefaults": false
        },
        "emailAddress": "",
        "phoneNumbers": [
          {
            "phoneNumber": "(555) 636-2701",
            "type": "Home"
          }
        ]
      },
      "savedSuccessfully": false,
      "isPending": false,
      "isVRK": false,
      "isEmergencyContact": true
    },
    {
      "id": "EC-2",
      "formattedName": "Barney Gumble",
      "relationToPatient": {
        "name": "Friend",
        "labelText": "Friend",
        "isInactive": false
      },
      "isPrimaryContact": false,
      "isLinkedToOtherPatient": false,
      "isHCA": false,
      "isAddressLinkedToPatient": false,
      "contactInformation": {
        "address": {
          "street": "12 Bowlarama Lane",
          "city": "Springfield",
          "county": {
            "number": "",
            "title": "",
            "isInactive": false
          },
          "state": {
            "number": "",
            "title": "NT",
            "abbreviation": "NT",
            "isInactive": false
          },
          "zip": "49007",
          "country": {
            "number": "1",
            "title": "United States of America",
            "isInactive": false
          },
          "houseNumber": "",
          "district": {
            "number": "",
            "abbreviation": "",
            "isInactive": false
          },
          "formattedValues": [
            "12 Bowlarama Lane",
            "Springfield, NT 49007"
          ],
          "allowArbitraryInput": true,
          "allowDefaults": false
        },
        "emailAddress": "",
        "phoneNumbers": [
          {
            "phoneNumber": "(555) 636-2800",
            "type": "Home"
          }
        ]
      },
      "savedSuccessfully": false,
      "isPending": false,
      "isVRK": false,
      "isEmergencyContact": true
    }
  ],
  "relationToPatientChoices": [
    {
      "name": "Spouse",
      "labelText": "Spouse",
      "isInactive": false
    },
    {
      "name": "Friend",
      "labelText": "Friend",
      "isInactive": false
    },
    {
      "name": "Parent",
      "labelText": "Parent",
      "isInactive": false
    },
    {
      "name": "Child",
      "labelText": "Child",
      "isInactive": false
    }
  ],
  "requiredFields": [],
  "vrkFields": [],
  "hasEndOfLifePageMnemonic": false
}
```

</details>

<details>
<summary><code>mode: standard</code> (833 chars)</summary>

- **hideEmergencyContacts**: false

## contacts (2)

### contacts 1

- **id**: EC-1
- **formattedName**: Marge Simpson

#### relationToPatient

- **name**: Spouse

#### contactInformation

##### phoneNumbers (1)

| phoneNumber | type |
| - | - |
| (555) 636-2701 | Home |
- **emailAddress**: (empty)

##### address

- **formattedValues**: 742 Evergreen Terrace, Springfield, NT 49007
- **isPrimaryContact**: true
- **isEmergencyContact**: true

### contacts 2

- **id**: EC-2
- **formattedName**: Barney Gumble

#### relationToPatient

- **name**: Friend

#### contactInformation

##### phoneNumbers (1)

| phoneNumber | type |
| - | - |
| (555) 636-2800 | Home |
- **emailAddress**: (empty)

##### address

- **formattedValues**: 12 Bowlarama Lane, Springfield, NT 49007
- **isPrimaryContact**: false
- **isEmergencyContact**: true

</details>

<details>
<summary><code>mode: concise</code> (456 chars)</summary>

## contacts (2)

### contacts 1

- **id**: EC-1
- **formattedName**: Marge Simpson

#### relationToPatient

- **name**: Spouse

#### contactInformation

##### phoneNumbers (1)

| phoneNumber | type |
| - | - |
| (555) 636-2701 | Home |

### contacts 2

- **id**: EC-2
- **formattedName**: Barney Gumble

#### relationToPatient

- **name**: Friend

#### contactInformation

##### phoneNumbers (1)

| phoneNumber | type |
| - | - |
| (555) 636-2800 | Home |

</details>

<details>
<summary><code>mode: json</code> (679 chars)</summary>

```json
{
  "hideEmergencyContacts": false,
  "contacts": [
    {
      "id": "EC-1",
      "formattedName": "Marge Simpson",
      "relationToPatient": {
        "name": "Spouse"
      },
      "contactInformation": {
        "phoneNumbers": [
          {
            "phoneNumber": "(555) 636-2701",
            "type": "Home"
          }
        ],
        "emailAddress": "",
        "address": {
          "formattedValues": [
            "742 Evergreen Terrace",
            "Springfield, NT 49007"
          ]
        }
      },
      "isPrimaryContact": true,
      "isEmergencyContact": true
    },
    {
      "id": "EC-2",
      "formattedName": "Barney Gumble",
      "relationToPatient": {
        "name": "Friend"
      },
      "contactInformation": {
        "phoneNumbers": [
          {
            "phoneNumber": "(555) 636-2800",
            "type": "Home"
          }
        ],
        "emailAddress": "",
        "address": {
          "formattedValues": [
            "12 Bowlarama Lane",
            "Springfield, NT 49007"
          ]
        }
      },
      "isPrimaryContact": false,
      "isEmergencyContact": true
    }
  ]
}
```

</details>

---

### `get_notification_preferences`

Which notifications this MyChart sends and on which channels (email, text, push, phone, mail), topic by topic, as this health system arranges them — including the ones locked on — plus the email and mobile number they go to.

<details>
<summary><code>mode: raw</code> (7107 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/communicationPreferences/GetContactInformation",
      "method": "POST",
      "requestBody": {},
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "email": "homer.simpson@springfieldnuclear.example.com",
        "mobilePhone": "",
        "emailPending": false,
        "mobilePending": false,
        "showLinkToContactInfo": true,
        "mediaTypesMissingContactMethod": [],
        "proxyContextName": "",
        "mobileIsVerified": false
      }
    },
    {
      "path": "/api/communicationPreferences/GetPreferences",
      "method": "POST",
      "requestBody": {},
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "groupers": {
          "WP-24GRP0": {
            "hstId": "WP-24GRP0",
            "title": "Appointments",
            "description": "Reminders and updates about upcoming appointments",
            "conceptIds": [
              "WP-24CPT0x0",
              "WP-24CPT0x1"
            ]
          },
          "WP-24GRP1": {
            "hstId": "WP-24GRP1",
            "title": "Messages",
            "description": "New messages and letters",
            "conceptIds": [
              "WP-24CPT1x0",
              "WP-24CPT1x1"
            ]
          },
          "WP-24GRP2": {
            "hstId": "WP-24GRP2",
            "title": "Health",
            "description": "Test results and prescriptions",
            "conceptIds": [
              "WP-24CPT2x0",
              "WP-24CPT2x1"
            ]
          },
          "WP-24GRP3": {
            "hstId": "WP-24GRP3",
            "title": "Billing",
            "description": "Statements and payment reminders",
            "conceptIds": [
              "WP-24CPT3x0"
            ]
          },
          "WP-24GRP4": {
            "hstId": "WP-24GRP4",
            "title": "Account Management",
            "description": "Changes to your account",
            "conceptIds": [
              "WP-24CPT4x0"
            ]
          },
          "WP-24GRP5": {
            "hstId": "WP-24GRP5",
            "title": "Care Companion",
            "description": "Tasks in your care plan",
            "conceptIds": [
              "WP-24CPT5x0"
            ],
            "otherPreferencesLinkPath": "/app/care-companion/settings",
            "otherPreferencesLinkText": "Care Companion Settings"
          }
        },
        "concepts": {
          "WP-24CPT0x0": {
            "hstId": "WP-24CPT0x0",
            "title": "Status Updates",
            "description": "Receive a notification when an appointment changes.",
            "mediaIds": [
              "WP-24MED0x0x0",
              "WP-24MED0x0x1",
              "WP-24MED0x0x2"
            ],
            "additionalItemSectionId": "WP-24SEC0x0"
          },
          "WP-24CPT0x1": {
            "hstId": "WP-24CPT0x1",
            "title": "Wait List Offer",
            "description": "Receive a notification when an earlier appointment opens up.",
            "mediaIds": [
              "WP-24MED0x1x0",
              "WP-24MED0x1x1"
            ],
            "additionalItemSectionId": "WP-24SEC0x1"
          },
          "WP-24CPT1x0": {
            "hstId": "WP-24CPT1x0",
            "title": "New Message",
            "description": "Receive a notification when you have a new message.",
            "mediaIds": [
              "WP-24MED1x0x0",
              "WP-24MED1x0x1",
              "WP-24MED1x0x2"
            ],
            "additionalItemSectionId": ""
          },
          "WP-24CPT1x1": {
            "hstId": "WP-24CPT1x1",
            "title": "Letters",
            "description": "Receive a notification when a new letter is available.",
            "mediaIds": [
              "WP-24MED1x1x0",
              "WP-24MED1x1x1"
            ],
            "additionalItemSectionId": ""
          },
          "WP-24CPT2x0": {
            "hstId": "WP-24CPT2x0",
            "title": "Test Result",
            "description": "Receive a notification when a new test result is available.",
            "mediaIds": [
              "WP-24MED2x0x0",
              "WP-24MED2x0x1",
              "WP-24MED2x0x2"
            ],
            "additionalItemSectionId": ""
          },
          "WP-24CPT2x1": {
            "hstId": "WP-24CPT2x1",
            "title": "Prescription",
            "description": "Receive a notification when a prescription is ready.",
            "mediaIds": [
              "WP-24MED2x1x0",
              "WP-24MED2x1x1"
            ],
            "additionalItemSectionId": ""
          },
          "WP-24CPT3x0": {
            "hstId": "WP-24CPT3x0",
            "title": "Statement",
            "description": "Receive a notification when a new statement is available.",
            "mediaIds": [
              "WP-24MED3x0x0",
              "WP-24MED3x0x1"
            ],
            "additionalItemSectionId": ""
          },
          "WP-24CPT4x0": {
            "hstId": "WP-24CPT4x0",
            "title": "Password Changed",
            "description": "Receive a notification when your password is changed.",
            "mediaIds": [
              "WP-24MED4x0x0",
              "WP-24MED4x0x1"
            ],
            "additionalItemSectionId": ""
          },
          "WP-24CPT5x0": {
            "hstId": "WP-24CPT5x0",
            "title": "New Task",
            "description": "Receive a notification when a new task is assigned.",
            "mediaIds": [
              "WP-24MED5x0x0"
            ],
            "additionalItemSectionId": ""
          }
        },
        "medias": {
          "WP-24MED0x0x0": {
            "mediaId": "WP-24MED0x0x0",
            "type": "1",
            "toggleStatus": 1
          },
          "WP-24MED0x0x1": {
            "mediaId": "WP-24MED0x0x1",
            "type": "100",
            "toggleStatus": 0
          },
          "WP-24MED0x0x2": {
            "mediaId": "WP-24MED0x0x2",
            "type": "6",
            "toggleStatus": 1
          },
          "WP-24MED0x1x0": {
            "mediaId": "WP-24MED0x1x0",
            "type": "1",
            "toggleStatus": 1
          },
          "WP-24MED0x1x1": {
            "mediaId": "WP-24MED0x1x1",
            "type": "100",
            "toggleStatus": 0
          },
          "WP-24MED1x0x0": {
            "mediaId": "WP-24MED1x0x0",
            "type": "1",
            "toggleStatus": 1
          },
          "WP-24MED1x0x1": {
            "mediaId": "WP-24MED1x0x1",
            "type": "100",
            "toggleStatus": 0
          },
          "WP-24MED1x0x2": {
            "mediaId": "WP-24MED1x0x2",
            "type": "6",
            "toggleStatus": 1
          },
          "WP-24MED1x1x0": {
            "mediaId": "WP-24MED1x1x0",
            "type": "1",
            "toggleStatus": 0
          },
          "WP-24MED1x1x1": {
            "mediaId": "WP-24MED1x1x1",
            "type": "6",
            "toggleStatus": 0
          },
          "WP-24MED2x0x0": {
            "mediaId": "WP-24MED2x0x0",
            "type": "1",
            "toggleStatus": 1
          },
          "WP-24MED2x0x1": {
            "mediaId": "WP-24MED2x0x1",
            "type": "100",
            "toggleStatus": 0
          },
          "WP-24MED2x0x2": {
            "mediaId": "WP-24MED2x0x2",
            "type": "6",
            "toggleStatus": 1
          },
          "WP-24MED2x1x0": {
            "mediaId": "WP-24MED2x1x0",
            "type": "1",
            "toggleStatus": 0
          },
          "WP-24MED2x1x1": {
            "mediaId": "WP-24MED2x1x1",
            "type": "100",
            "toggleStatus": 0
          },
          "WP-24MED3x0x0": {
            "mediaId": "WP-24MED3x0x0",
            "type": "1",
            "toggleStatus": 1
          },
          "WP-24MED3x0x1": {
            "mediaId": "WP-24MED3x0x1",
            "type": "3",
            "toggleStatus": 0
          },
          "WP-24MED4x0x0": {
            "mediaId": "WP-24MED4x0x0",
            "type": "1",
            "toggleStatus": 3
          },
          "WP-24MED4x0x1": {
            "mediaId": "WP-24MED4x0x1",
            "type": "100",
            "toggleStatus": 0
          },
          "WP-24MED5x0x0": {
            "mediaId": "WP-24MED5x0x0",
            "type": "6",
            "toggleStatus": 1
          }
        },
        "additionalItemSections": {
          "WP-24SEC0x0": {
            "sectionType": "Checkbox",
            "optionDescriptionMap": {
              "WP-24OPT0x0x0": "Scheduled",
              "WP-24OPT0x0x1": "Changed",
              "WP-24OPT0x0x2": "Canceled",
              "WP-24OPT0x0x3": "Missed"
            },
            "optionSelectionMap": {
              "WP-24OPT0x0x0": true,
              "WP-24OPT0x0x1": true,
              "WP-24OPT0x0x2": true,
              "WP-24OPT0x0x3": false
            },
            "optionIds": [
              "WP-24OPT0x0x0",
              "WP-24OPT0x0x1",
              "WP-24OPT0x0x2",
              "WP-24OPT0x0x3"
            ],
            "sectionDescription": "Receive reminders when your appointment has been: ",
            "sectionId": "WP-24SEC0x0",
            "dropDownAdditionalItemId": ""
          },
          "WP-24SEC0x1": {
            "sectionType": "Checkbox",
            "optionDescriptionMap": {
              "WP-24OPT0x1x0": "Automatically sign up my appointments for earlier offers"
            },
            "optionSelectionMap": {
              "WP-24OPT0x1x0": true
            },
            "optionIds": [
              "WP-24OPT0x1x0"
            ],
            "sectionDescription": "",
            "sectionId": "WP-24SEC0x1",
            "dropDownAdditionalItemId": ""
          }
        },
        "grouperOrder": [
          "WP-24GRP0",
          "WP-24GRP1",
          "WP-24GRP2",
          "WP-24GRP3",
          "WP-24GRP4",
          "WP-24GRP5"
        ],
        "paperlessBillingRequiredConcepts": [
          "WP-24CPT3x0"
        ],
        "canApplyToAll": false,
        "smsFlagOn": true,
        "userAcceptsSms": false,
        "showContactInformation": true,
        "grouperIdToExpandOnLoad": ""
      }
    },
    {
      "path": "/app/communication-preferences",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\" dir=\"ltr\">\n<head>\n  <title>MyChart</title>\n  <meta http-equiv=\"content-type\" content=\"text/html; charset=utf-8\" />\n</head>\n<body>\n  <div class='hidden' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <div></div>\n</body>\n</html>",
      "purpose": "token"
    }
  ]
}
```

</details>

<details>
<summary><code>mode: standard</code> (4879 chars)</summary>

## groupers (6)

### groupers 1

- **title**: Appointments
- **description**: Reminders and updates about upcoming appointments

#### concepts (2)

##### concepts 1

- **title**: Status Updates
- **description**: Receive a notification when an appointment changes.

###### medias (3)

| type | channel | toggleStatus | status |
| - | - | - | - |
| 1 | Email | 1 | On |
| 100 | Text | 0 | Off |
| 6 | Push | 1 | On |
- **channelsOn**: Email, Push
- **requiredForPaperlessBilling**: false

###### additionalItemSection

- **sectionType**: Checkbox
- **sectionDescription**: Receive reminders when your appointment has been: 

###### options (4)

| description | selected |
| - | - |
| Scheduled | true |
| Changed | true |
| Canceled | true |
| Missed | false |

##### concepts 2

- **title**: Wait List Offer
- **description**: Receive a notification when an earlier appointment opens up.

###### medias (2)

| type | channel | toggleStatus | status |
| - | - | - | - |
| 1 | Email | 1 | On |
| 100 | Text | 0 | Off |
- **channelsOn**: Email
- **requiredForPaperlessBilling**: false

###### additionalItemSection

- **sectionType**: Checkbox
- **sectionDescription**: (empty)

###### options (1)

| description | selected |
| - | - |
| Automatically sign up my appointments for earlier offers | true |

- **otherPreferencesLinkText**: (none)

### groupers 2

- **title**: Messages
- **description**: New messages and letters

#### concepts (2)

##### concepts 1

- **title**: New Message
- **description**: Receive a notification when you have a new message.

###### medias (3)

| type | channel | toggleStatus | status |
| - | - | - | - |
| 1 | Email | 1 | On |
| 100 | Text | 0 | Off |
| 6 | Push | 1 | On |
- **channelsOn**: Email, Push
- **requiredForPaperlessBilling**: false
- **additionalItemSection**: (none)

##### concepts 2

- **title**: Letters
- **description**: Receive a notification when a new letter is available.

###### medias (2)

| type | channel | toggleStatus | status |
| - | - | - | - |
| 1 | Email | 0 | Off |
| 6 | Push | 0 | Off |
- **channelsOn**: (none)
- **requiredForPaperlessBilling**: false
- **additionalItemSection**: (none)

- **otherPreferencesLinkText**: (none)

### groupers 3

- **title**: Health
- **description**: Test results and prescriptions

#### concepts (2)

##### concepts 1

- **title**: Test Result
- **description**: Receive a notification when a new test result is available.

###### medias (3)

| type | channel | toggleStatus | status |
| - | - | - | - |
| 1 | Email | 1 | On |
| 100 | Text | 0 | Off |
| 6 | Push | 1 | On |
- **channelsOn**: Email, Push
- **requiredForPaperlessBilling**: false
- **additionalItemSection**: (none)

##### concepts 2

- **title**: Prescription
- **description**: Receive a notification when a prescription is ready.

###### medias (2)

| type | channel | toggleStatus | status |
| - | - | - | - |
| 1 | Email | 0 | Off |
| 100 | Text | 0 | Off |
- **channelsOn**: (none)
- **requiredForPaperlessBilling**: false
- **additionalItemSection**: (none)

- **otherPreferencesLinkText**: (none)

### groupers 4

- **title**: Billing
- **description**: Statements and payment reminders

#### concepts (1)

##### concepts 1

- **title**: Statement
- **description**: Receive a notification when a new statement is available.

###### medias (2)

| type | channel | toggleStatus | status |
| - | - | - | - |
| 1 | Email | 1 | On |
| 3 | Mail | 0 | Off |
- **channelsOn**: Email
- **requiredForPaperlessBilling**: true
- **additionalItemSection**: (none)

- **otherPreferencesLinkText**: (none)

### groupers 5

- **title**: Account Management
- **description**: Changes to your account

#### concepts (1)

##### concepts 1

- **title**: Password Changed
- **description**: Receive a notification when your password is changed.

###### medias (2)

| type | channel | toggleStatus | status |
| - | - | - | - |
| 1 | Email | 3 | LockedOn |
| 100 | Text | 0 | Off |
- **channelsOn**: Email
- **requiredForPaperlessBilling**: false
- **additionalItemSection**: (none)

- **otherPreferencesLinkText**: (none)

### groupers 6

- **title**: Care Companion
- **description**: Tasks in your care plan

#### concepts (1)

##### concepts 1

- **title**: New Task
- **description**: Receive a notification when a new task is assigned.

###### medias (1)

| type | channel | toggleStatus | status |
| - | - | - | - |
| 6 | Push | 1 | On |
- **channelsOn**: Push
- **requiredForPaperlessBilling**: false
- **additionalItemSection**: (none)

- **otherPreferencesLinkText**: Care Companion Settings

- **smsFlagOn**: true
- **userAcceptsSms**: false

## contactInformation

- **email**: homer.simpson@springfieldnuclear.example.com
- **mobilePhone**: (empty)
- **emailPending**: false
- **mobilePending**: false
- **mobileIsVerified**: false
- **mediaTypesMissingContactMethod**: (none)
- **proxyContextName**: (empty)

</details>

<details>
<summary><code>mode: concise</code> (839 chars)</summary>

## groupers (6)

### groupers 1

- **title**: Appointments

#### concepts (2)

| title | channelsOn |
| - | - |
| Status Updates | Email, Push |
| Wait List Offer | Email |

### groupers 2

- **title**: Messages

#### concepts (2)

| title | channelsOn |
| - | - |
| New Message | Email, Push |
| Letters | |

### groupers 3

- **title**: Health

#### concepts (2)

| title | channelsOn |
| - | - |
| Test Result | Email, Push |
| Prescription | |

### groupers 4

- **title**: Billing

#### concepts (1)

| title | channelsOn |
| - | - |
| Statement | Email |

### groupers 5

- **title**: Account Management

#### concepts (1)

| title | channelsOn |
| - | - |
| Password Changed | Email |

### groupers 6

- **title**: Care Companion

#### concepts (1)

| title | channelsOn |
| - | - |
| New Task | Push |

- **userAcceptsSms**: false

</details>

<details>
<summary><code>mode: json</code> (4433 chars)</summary>

```json
{
  "groupers": [
    {
      "title": "Appointments",
      "description": "Reminders and updates about upcoming appointments",
      "concepts": [
        {
          "title": "Status Updates",
          "description": "Receive a notification when an appointment changes.",
          "medias": [
            {
              "type": "1",
              "channel": "Email",
              "toggleStatus": 1,
              "status": "On"
            },
            {
              "type": "100",
              "channel": "Text",
              "toggleStatus": 0,
              "status": "Off"
            },
            {
              "type": "6",
              "channel": "Push",
              "toggleStatus": 1,
              "status": "On"
            }
          ],
          "channelsOn": [
            "Email",
            "Push"
          ],
          "requiredForPaperlessBilling": false,
          "additionalItemSection": {
            "sectionType": "Checkbox",
            "sectionDescription": "Receive reminders when your appointment has been: ",
            "options": [
              {
                "description": "Scheduled",
                "selected": true
              },
              {
                "description": "Changed",
                "selected": true
              },
              {
                "description": "Canceled",
                "selected": true
              },
              {
                "description": "Missed",
                "selected": false
              }
            ]
          }
        },
        {
          "title": "Wait List Offer",
          "description": "Receive a notification when an earlier appointment opens up.",
          "medias": [
            {
              "type": "1",
              "channel": "Email",
              "toggleStatus": 1,
              "status": "On"
            },
            {
              "type": "100",
              "channel": "Text",
              "toggleStatus": 0,
              "status": "Off"
            }
          ],
          "channelsOn": [
            "Email"
          ],
          "requiredForPaperlessBilling": false,
          "additionalItemSection": {
            "sectionType": "Checkbox",
            "sectionDescription": "",
            "options": [
              {
                "description": "Automatically sign up my appointments for earlier offers",
                "selected": true
              }
            ]
          }
        }
      ],
      "otherPreferencesLinkText": null
    },
    {
      "title": "Messages",
      "description": "New messages and letters",
      "concepts": [
        {
          "title": "New Message",
          "description": "Receive a notification when you have a new message.",
          "medias": [
            {
              "type": "1",
              "channel": "Email",
              "toggleStatus": 1,
              "status": "On"
            },
            {
              "type": "100",
              "channel": "Text",
              "toggleStatus": 0,
              "status": "Off"
            },
            {
              "type": "6",
              "channel": "Push",
              "toggleStatus": 1,
              "status": "On"
            }
          ],
          "channelsOn": [
            "Email",
            "Push"
          ],
          "requiredForPaperlessBilling": false,
          "additionalItemSection": null
        },
        {
          "title": "Letters",
          "description": "Receive a notification when a new letter is available.",
          "medias": [
            {
              "type": "1",
              "channel": "Email",
              "toggleStatus": 0,
              "status": "Off"
            },
            {
              "type": "6",
              "channel": "Push",
              "toggleStatus": 0,
              "status": "Off"
            }
          ],
          "channelsOn": [],
          "requiredForPaperlessBilling": false,
          "additionalItemSection": null
        }
      ],
      "otherPreferencesLinkText": null
    },
    {
      "title": "Health",
      "description": "Test results and prescriptions",
      "concepts": [
        {
          "title": "Test Result",
          "description": "Receive a notification when a new test result is available.",
          "medias": [
            {
              "type": "1",
              "channel": "Email",
              "toggleStatus": 1,
              "status": "On"
            },
            {
              "type": "100",
              "channel": "Text",
              "toggleStatus": 0,
              "status": "Off"
            },
            {
              "type": "6",
              "channel": "Push",
              "toggleStatus": 1,
              "status": "On"
            }
          ],
          "channelsOn": [
            "Email",
            "Push"
          ],
          "requiredForPaperlessBilling": false,
          "additionalItemSection": null
        },
        {
          "title": "Prescription",
          "description": "Receive a notification when a prescription is ready.",
          "medias": [
            {
              "type": "1",
              "channel": "Email",
              "toggleStatus": 0,
              "status": "Off"
            },
            {
              "type": "100",
              "channel": "Text",
              "toggleStatus": 0,
              "status": "Off"
            }
          ],
          "channelsOn": [],
          "requiredForPaperlessBilling": false,
          "additionalItemSection": null
        }
      ],
      "otherPreferencesLinkText": null
    },
    {
      "title": "Billing",
      "description": "Statements and payment reminders",
      "concepts": [
        {
          "title": "Statement",
          "description": "Receive a notification when a new statement is available.",
          "medias": [
            {
              "type": "1",
              "channel": "Email",
              "toggleStatus": 1,
              "status": "On"
            },
            {
              "type": "3",
              "channel": "Mail",
              "toggleStatus": 0,
              "status": "Off"
            }
          ],
          "channelsOn": [
            "Email"
          ],
          "requiredForPaperlessBilling": true,
          "additionalItemSection": null
        }
      ],
      "otherPreferencesLinkText": null
    },
    {
      "title": "Account Management",
      "description": "Changes to your account",
      "concepts": [
        {
          "title": "Password Changed",
          "description": "Receive a notification when your password is changed.",
          "medias": [
            {
              "type": "1",
              "channel": "Email",
              "toggleStatus": 3,
              "status": "LockedOn"
            },
            {
              "type": "100",
              "channel": "Text",
              "toggleStatus": 0,
              "status": "Off"
            }
          ],
          "channelsOn": [
            "Email"
          ],
          "requiredForPaperlessBilling": false,
          "additionalItemSection": null
        }
      ],
      "otherPreferencesLinkText": null
    },
    {
      "title": "Care Companion",
      "description": "Tasks in your care plan",
      "concepts": [
        {
          "title": "New Task",
          "description": "Receive a notification when a new task is assigned.",
          "medias": [
            {
              "type": "6",
              "channel": "Push",
              "toggleStatus": 1,
              "status": "On"
            }
          ],
          "channelsOn": [
            "Push"
          ],
          "requiredForPaperlessBilling": false,
          "additionalItemSection": null
        }
      ],
      "otherPreferencesLinkText": "Care Companion Settings"
    }
  ],
  "smsFlagOn": true,
  "userAcceptsSms": false,
  "contactInformation": {
    "email": "homer.simpson@springfieldnuclear.example.com",
    "mobilePhone": "",
    "emailPending": false,
    "mobilePending": false,
    "mobileIsVerified": false,
    "mediaTypesMissingContactMethod": [],
    "proxyContextName": ""
  }
}
```

</details>

---

### `get_account_settings`

Paperless enrollment (statements, EOBs, invoices, after-visit summaries), when new test results are released, two-step verification and password age, text-message consent, and whether the record is shared through Care Everywhere.

<details>
<summary><code>mode: raw</code> (8485 chars)</summary>

```json
{
  "requests": [
    {
      "path": "/api/care-everywhere-opt-out/GetCeConfiguration",
      "method": "POST",
      "requestBody": {},
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "dxtId": 1001,
        "isPatientOptedIn": true,
        "doesPatientReqConsent": false,
        "authorizationRequirements": 3,
        "canSignAllOrgAuthorizations": true,
        "hasNonStandardProspectiveAuth": false,
        "hasAuthsOnFile": false,
        "authNotReqReason": 0,
        "authReqReason": 0,
        "canAuthOverride": false,
        "mcesAccessLevel": 0,
        "hideMCESEduVideo": false,
        "isThresholdMet": false,
        "userLocale": "en-US",
        "canChangeCeStatus": true,
        "hasPatientRequiredAuth": false,
        "isPayerOnly": false,
        "orgLogo": "",
        "orgAuthPreferences": false,
        "needsAuthorization": false,
        "authorizationMnemonic": false,
        "allowToggleDXT234": true
      }
    },
    {
      "path": "/api/paperless-settings/GetCombinedPaperless",
      "method": "POST",
      "requestBody": {},
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "billingInfo": {
          "isLTCEnabled": false,
          "hasAnAuthUser": false,
          "status": 1,
          "allowSignup": true,
          "showNoNotifsPopup": false,
          "allowCancel": true
        },
        "eobInfo": {
          "status": -1,
          "allowSignup": false,
          "showNoNotifsPopup": false,
          "allowCancel": false
        },
        "invoiceInfo": {
          "status": -1,
          "allowSignup": false,
          "showNoNotifsPopup": false,
          "allowCancel": false
        },
        "avsInfo": {
          "status": 3,
          "allowSignup": true,
          "showNoNotifsPopup": false,
          "allowCancel": false
        },
        "showContactInfo": true,
        "expandID": ""
      }
    },
    {
      "path": "/api/security-settings/GetInitialSettings",
      "method": "POST",
      "requestBody": {},
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "passwordLastUpdated": "Jan 10, 2026",
        "twoFactorEmailSmsOn": false,
        "twoFactorTOTPOn": false,
        "twoFactorRequired": false,
        "rememberWebDevices": false,
        "rememberWebDevicesAllowed": false,
        "isUserOptedIntoPreviewFeatures": false,
        "arePreviewFeaturesEnabled": true,
        "nativeLoginAllowed": true,
        "passwordChangeAvailable": true,
        "commPrefAvailable": true,
        "passkeyLoginAvailable": true,
        "systemMethodsList": [
          1,
          2,
          3
        ],
        "allowEmailSmsToggle": true,
        "allowTotpToggle": true,
        "isMyChartCentral": false,
        "isUserDoubleActivated": false,
        "deactivateAccountAllowed": true,
        "hasPersonalInformationSecurity": true
      }
    },
    {
      "path": "/api/test-results/GetResultsReleasePreferences",
      "method": "POST",
      "requestBody": {},
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "options": [
          {
            "value": "1",
            "titleUtf8": "Show me test results as soon as possible"
          },
          {
            "value": "2",
            "titleUtf8": "Wait to show me test results"
          }
        ],
        "chosenRRPreference": ""
      }
    },
    {
      "path": "/api/textoptin/GetConsentData",
      "method": "POST",
      "requestBody": {},
      "status": 200,
      "contentType": "application/json;charset=utf-8",
      "body": {
        "consentData": {
          "phone": "",
          "shortCodesConsent": {}
        },
        "primarySender": {
          "callToAction": "Text messages about your care at Springfield General will be sent to the phone number above. Message and data rates may apply. Text STOP to opt out.",
          "termsAndConditionsURL": "",
          "privacyPolicyURL": "",
          "shortCode": "55555",
          "displayName": "",
          "hasRcsSender": false
        },
        "secondarySenders": []
      }
    },
    {
      "path": "/app/care-everywhere-opt-out",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\" dir=\"ltr\">\n<head>\n  <title>MyChart</title>\n  <meta http-equiv=\"content-type\" content=\"text/html; charset=utf-8\" />\n</head>\n<body>\n  <div class='hidden' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <div></div>\n</body>\n</html>",
      "purpose": "token"
    },
    {
      "path": "/app/paperless-settings",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\" dir=\"ltr\">\n<head>\n  <title>MyChart</title>\n  <meta http-equiv=\"content-type\" content=\"text/html; charset=utf-8\" />\n</head>\n<body>\n  <div class='hidden' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <div></div>\n</body>\n</html>",
      "purpose": "token"
    },
    {
      "path": "/app/security-settings",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\" dir=\"ltr\">\n<head>\n  <title>MyChart</title>\n  <meta http-equiv=\"content-type\" content=\"text/html; charset=utf-8\" />\n</head>\n<body>\n  <div class='hidden' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <div></div>\n</body>\n</html>",
      "purpose": "token"
    },
    {
      "path": "/app/test-results",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\" dir=\"ltr\">\n<head>\n  <title>MyChart</title>\n  <meta http-equiv=\"content-type\" content=\"text/html; charset=utf-8\" />\n</head>\n<body>\n  <div class='hidden' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <div></div>\n</body>\n</html>",
      "purpose": "token"
    },
    {
      "path": "/app/text-opt-in",
      "method": "GET",
      "status": 200,
      "contentType": "text/html; charset=utf-8",
      "body": "<!DOCTYPE html>\n<html xmlns=\"http://www.w3.org/1999/xhtml\" lang=\"en\" dir=\"ltr\">\n<head>\n  <title>MyChart</title>\n  <meta http-equiv=\"content-type\" content=\"text/html; charset=utf-8\" />\n</head>\n<body>\n  <div class='hidden' id='__CSRFContainer'><input name=\"__RequestVerificationToken\" type=\"hidden\" value=\"fake-csrf-token-00000000000000000000000000000000\" /></div>\n  <script>\n(function () {\n  var originalFetch = window.fetch;\n  window.fetch = function (url, opts) {\n    opts = opts || {};\n    if ((opts.method || 'GET').toUpperCase() === 'POST') {\n      var el = document.querySelector('#__CSRFContainer input[name=__RequestVerificationToken]');\n      if (el) {\n        opts.headers = opts.headers || {};\n        if (!opts.headers['__RequestVerificationToken']) {\n          opts.headers['__RequestVerificationToken'] = el.value;\n        }\n      }\n    }\n    return originalFetch.call(this, url, opts);\n  };\n})();\n</script>\n  <div></div>\n</body>\n</html>",
      "purpose": "token"
    }
  ]
}
```

</details>

<details>
<summary><code>mode: standard</code> (1526 chars)</summary>

## paperless

### billingInfo

- **status**: 1
- **statusName**: SignedUp
- **allowSignup**: true
- **allowCancel**: true

### eobInfo

- **status**: -1
- **statusName**: NotEligible
- **allowSignup**: false
- **allowCancel**: false

### invoiceInfo

- **status**: -1
- **statusName**: NotEligible
- **allowSignup**: false
- **allowCancel**: false

### avsInfo

- **status**: 3
- **statusName**: NoResponse
- **allowSignup**: true
- **allowCancel**: false

## resultsRelease

### options (2)

| value | titleUtf8 |
| - | - |
| 1 | Show me test results as soon as possible |
| 2 | Wait to show me test results |
- **chosenRRPreference**: (empty)
- **chosenRRPreferenceTitle**: (none)

## security

- **passwordLastUpdated**: Jan 10, 2026
- **twoFactorEmailSmsOn**: false
- **twoFactorTOTPOn**: false
- **twoFactorRequired**: false
- **allowEmailSmsToggle**: true
- **allowTotpToggle**: true
- **passkeyLoginAvailable**: true
- **rememberWebDevices**: false
- **rememberWebDevicesAllowed**: false
- **passwordChangeAvailable**: true
- **isMyChartCentral**: false
- **deactivateAccountAllowed**: true

## textMessaging

### consentData

- **phone**: (empty)

#### shortCodesConsent

(empty)

### primarySender

- **shortCode**: 55555
- **displayName**: (empty)
- **termsAndConditionsURL**: (empty)
- **secondarySenders**: (none)

## careEverywhere

- **isPatientOptedIn**: true
- **canChangeCeStatus**: true
- **doesPatientReqConsent**: false
- **hasAuthsOnFile**: false
- **needsAuthorization**: false
- **unavailable**: (none)

</details>

<details>
<summary><code>mode: concise</code> (510 chars)</summary>

## paperless

### billingInfo

- **statusName**: SignedUp

### eobInfo

- **statusName**: NotEligible

### invoiceInfo

- **statusName**: NotEligible

### avsInfo

- **statusName**: NoResponse

## resultsRelease

- **chosenRRPreferenceTitle**: (none)

## security

- **twoFactorEmailSmsOn**: false
- **twoFactorTOTPOn**: false
- **passwordLastUpdated**: Jan 10, 2026

## textMessaging

### consentData

#### shortCodesConsent

(empty)

## careEverywhere

- **isPatientOptedIn**: true
- **unavailable**: (none)

</details>

<details>
<summary><code>mode: json</code> (1283 chars)</summary>

```json
{
  "paperless": {
    "billingInfo": {
      "status": 1,
      "statusName": "SignedUp",
      "allowSignup": true,
      "allowCancel": true
    },
    "eobInfo": {
      "status": -1,
      "statusName": "NotEligible",
      "allowSignup": false,
      "allowCancel": false
    },
    "invoiceInfo": {
      "status": -1,
      "statusName": "NotEligible",
      "allowSignup": false,
      "allowCancel": false
    },
    "avsInfo": {
      "status": 3,
      "statusName": "NoResponse",
      "allowSignup": true,
      "allowCancel": false
    }
  },
  "resultsRelease": {
    "options": [
      {
        "value": "1",
        "titleUtf8": "Show me test results as soon as possible"
      },
      {
        "value": "2",
        "titleUtf8": "Wait to show me test results"
      }
    ],
    "chosenRRPreference": "",
    "chosenRRPreferenceTitle": null
  },
  "security": {
    "passwordLastUpdated": "Jan 10, 2026",
    "twoFactorEmailSmsOn": false,
    "twoFactorTOTPOn": false,
    "twoFactorRequired": false,
    "allowEmailSmsToggle": true,
    "allowTotpToggle": true,
    "passkeyLoginAvailable": true,
    "rememberWebDevices": false,
    "rememberWebDevicesAllowed": false,
    "passwordChangeAvailable": true,
    "isMyChartCentral": false,
    "deactivateAccountAllowed": true
  },
  "textMessaging": {
    "consentData": {
      "phone": "",
      "shortCodesConsent": {}
    },
    "primarySender": {
      "shortCode": "55555",
      "displayName": "",
      "termsAndConditionsURL": ""
    },
    "secondarySenders": []
  },
  "careEverywhere": {
    "isPatientOptedIn": true,
    "canChangeCeStatus": true,
    "doesPatientReqConsent": false,
    "hasAuthsOnFile": false,
    "needsAuthorization": false
  },
  "unavailable": []
}
```

</details>
