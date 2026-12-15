# MCPB setup widget: user flow

How a user connects MyChart accounts through the Claude Desktop extension's setup widget
(`get_setup_widget`, a React app in [`clients/claude-desktop-extension/src/setup-widget/`](../clients/claude-desktop-extension/src/setup-widget/);
the flow below is the reducer in `flow.ts`).

The first screen asks whether to connect **real MyChart accounts** or **use a fake MyChart**.
The fake one signs in to `fake-mychart.fanpierlabs.com` as its no-2FA test patient in one click
and ends the widget, skipping everything below.

**Rule: the fake MyChart and real accounts are never connected together.** Either the demo is
saved or one or more real accounts are, never both. `clients/shared/mcp-server/demo-account.ts`
enforces it wherever a login is saved (`setup_account`, `connect_imported_account`,
`complete_2fa`). Connecting a real account deletes the demo login. The demo is refused while
any real account is saved, because making room would delete the user's real logins and passkeys,
so that only happens if the user disconnects them.

After the user picks import or manual, a disclaimer says OpenRecord is provided as-is and used
at the user's own risk, isn't affiliated with Epic or MyChart, and may violate Epic's terms of
service. **I agree** goes on to what they picked; **Exit** ends the widget and tells the chat the
user declined, so Claude doesn't carry on with setup. It is asked every
time the user makes that choice.

Real accounts are connected **one at a time**. Nearly every portal asks for a 2FA code, so each
account runs to the end (sign-in, code, passkey offer) before the widget asks about the
next one. After every account the user lands on the same list, which offers another
import (while any are left), a manual sign-in, or **I'm done**.

```mermaid
flowchart TD
    start([Setup widget opens]) --> realfake{Real accounts or<br/>a fake MyChart?}
    realfake -- Use a fake MyChart --> demo[[setup_account<br/>fake-mychart.fanpierlabs.com<br/>as homer]]
    demo -- logged_in --> demodone([Message to the chat:<br/>the fake account, fictional data])
    demo -- failed, or real accounts<br/>already saved --> realfake
    realfake -- Connect my real accounts --> choose{Import or<br/>enter manually?}
    choose -- Import from your browser<br/>or Enter manually --> disclaimer{Disclaimer<br/>as-is, not affiliated with Epic}
    disclaimer -- Exit --> declined([Message to the chat:<br/>the user declined, don't set up])
    disclaimer -- I agree, import --> consent
    disclaimer -- I agree, manual --> picker

    subgraph IMPORT [Import from your browser]
        consent[Permission screen<br/>what is read, what stays local] -- Allow --> scan[[import_browser_passwords<br/>macOS keychain prompt]]
        scan --> pick[Pick ONE login<br/>you can import more later]
        pick -- Connect --> imp[[connect_imported_account]]
    end

    subgraph MANUAL [Enter manually]
        picker[Search for a health system<br/>or type its web address] --> creds[Username + password]
        creds -- Connect --> setup[[setup_account]]
        setup -- wrong password --> creds
    end

    subgraph ACCOUNT [Finish this account]
        twofa[Enter the 2FA code<br/>complete_2fa] -- wrong code --> twofa
        twofa --> haspk{Passkey<br/>already saved?}
        haspk -- no --> offer[Set up a passkey?<br/>register_passkey or skip]
    end

    imp -- saved password is stale<br/>username prefilled --> creds
    imp -- need_2fa --> twofa
    setup -- need_2fa --> twofa
    imp -- logged_in --> haspk
    setup -- logged_in --> haspk

    haspk -- yes --> hub
    offer --> hub
    hub{Connected ✓<br/>Connect another?}
    hub -- Import another<br/>while logins remain --> pick
    hub -- Import from your browser<br/>not searched yet --> consent
    hub -- Enter an account manually --> picker
    hub -- "I'm done" --> appts{{get_upcoming_visits<br/>per account}}
    appts -- "none, not a Mac,<br/>or already syncing" --> hasmail
    appts -- "N to sync" --> cal[Add N appointments<br/>to Google Calendar?]
    cal -- "Sync" --> gcal{{connect_google_calendar}}
    gcal -- connected --> hasmail
    gcal -- error --> cal
    cal -- "No thanks" --> hasmail
    hasmail{Email already<br/>saved?} -- yes --> done([One message to the chat:<br/>each account + its passkey<br/>and calendar outcome])
    hasmail -- no --> mail[Interested in updates?<br/>set_contact_email, or skip]
    mail --> done
```

## Notes

- **Back buttons.** *Back* on the import-or-manual choice returns to the real-or-fake screen. From 2FA on an imported login, *Back* returns to the list (the pending
  login is dropped); on a manual login it returns to the username/password step. The
  sign-in step reached from a stale import goes back to the list, not the health-system search.
- **What the list offers.** A login connected in this widget leaves the list (it moves to the
  ✓ list above it). One already connected before, or saved without a username, is shown but
  can't be picked. When nothing pickable is left, the list disappears and **I'm done**
  becomes the main button.
- **Import ids expire** 10 minutes after the scan. If a long round of 2FA codes outlasts
  them, the list says so and offers *Import from your browser* again.
- **Passwords never reach the widget or Claude.** The widget handles only opaque import ids;
  `connect_imported_account` redeems one inside the server process.
- **The email is optional and asked once.** The last step asks for an email to hear about
  updates and so we can reach the user about a problem. It is saved as `email` in
  `~/.openrecord.json` and rides along with telemetry, which otherwise identifies the user only
  by the random `deviceId` in the same file. Once one is saved (list_accounts reports
  `contactEmailSaved`), later setups skip the step. The fake MyChart demo never asks.
- **Slow calls.** A call that outruns Claude Desktop's timeout comes back parked; the widget
  waits it out with `check_pending_call` (most likely the scan, sitting on the keychain prompt).
