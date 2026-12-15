// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, expect, test } from 'bun:test';
import {
  accountsView,
  DECLINED_MESSAGE,
  demoDoneMessage,
  errorText,
  initialState,
  nextSelectable,
  pickerRows,
  reducer,
  setupDoneMessage,
  stepTitle,
  twoFaDeliveryLabel,
  typedHostname,
  type Action,
  type FoundLogin,
  type State,
} from '../flow';

const run = (actions: Action[], from: State = initialState) => actions.reduce(reducer, from);

const login = (id: string, over: Partial<FoundLogin> = {}): FoundLogin => ({
  import_id: id,
  hostname: 'mychart.example.org',
  username: id,
  confidence: 'directory',
  ...over,
});

const homer = login('homer', { instance_name: 'Example Health', source: 'Chrome' });
const marge = login('marge', { hostname: 'mychart.other.org' });

/** The list straight after a scan that found homer and marge. */
const scanned = run([
  { type: 'goReal' },
  { type: 'goConsent' },
  { type: 'scanned', scan: { supported: true, accounts: [homer, marge] }, saved: { accounts: [] } },
]);

const loggedIn = (over: Record<string, unknown> = {}) => ({ state: 'logged_in', account: 'homer@mychart.example.org', passkey_saved: false, ...over });

describe('the disclaimer', () => {
  test('comes after the import-or-manual choice, and agreeing goes on to what was picked', () => {
    const toImport = run([{ type: 'goReal' }, { type: 'chooseMethod', next: 'consent' }]);
    expect(toImport.step).toEqual({ kind: 'disclaimer', next: 'consent' });
    expect(stepTitle(toImport)).toBe('Before you continue');
    expect(run([{ type: 'agree' }], toImport).step).toEqual({ kind: 'consent', error: null });

    const toManual = run([{ type: 'goReal' }, { type: 'chooseMethod', next: 'picker' }, { type: 'agree' }]);
    expect(toManual.step).toEqual({ kind: 'picker' });
  });

  test('is asked again every time the choice is made, even after agreeing', () => {
    const state = run([
      { type: 'goReal' },
      { type: 'chooseMethod', next: 'consent' },
      { type: 'agree' },
      { type: 'back' },
      { type: 'chooseMethod', next: 'picker' },
    ]);
    expect(state.step).toEqual({ kind: 'disclaimer', next: 'picker' });
  });

  test('back returns to the choice without agreeing', () => {
    const state = run([{ type: 'goReal' }, { type: 'chooseMethod', next: 'picker' }, { type: 'back' }]);
    expect(state.step).toEqual({ kind: 'choose' });
  });

  test('exiting ends setup with nothing connected, and tells Claude not to carry on', () => {
    const state = run([{ type: 'goReal' }, { type: 'chooseMethod', next: 'consent' }, { type: 'decline' }]);
    expect(state.step).toEqual({ kind: 'declined' });
    expect(state.connected).toEqual([]);
    expect(DECLINED_MESSAGE).toContain("Don't set up an account");
  });
});

describe('the first screen', () => {
  test('opens on real-or-fake, and real accounts go on to the import-or-manual choice', () => {
    expect(initialState.step).toEqual({ kind: 'start', error: null });
    const real = run([{ type: 'goReal' }]);
    expect(real.step.kind).toBe('choose');
    expect(run([{ type: 'back' }], real).step.kind).toBe('start');
  });

  test('the fake MyChart connects and finishes the widget, skipping 2FA and the passkey offer', () => {
    const state = run([
      { type: 'connectDemo' },
      { type: 'demoResult', result: loggedIn({ account: 'homer@fake-mychart.fanpierlabs.com' }) },
    ]);
    expect(state.step).toEqual({ kind: 'done' });
    expect(state.connected).toEqual([{ name: 'Fake MyChart', account: 'homer@fake-mychart.fanpierlabs.com', passkey: null }]);
    expect(demoDoneMessage('homer@fake-mychart.fanpierlabs.com')).toContain('fictional test data');
  });

  test('a fake MyChart that does not sign in returns to the first screen with the reason', () => {
    const state = run([{ type: 'connectDemo' }, { type: 'demoResult', result: 'Error: fake-mychart is down' }]);
    expect(state.step).toEqual({ kind: 'start', error: 'fake-mychart is down' });
    expect(state.connected).toEqual([]);
  });

  test('a fake MyChart refused for real accounts already saved names them, in words for the user', () => {
    const state = run([{ type: 'connectDemo' }, { type: 'demoResult', result: { state: 'demo_conflict', accounts: ['a@mychart.example.org'], message: 'for Claude' } }]);
    expect(state.step).toMatchObject({ kind: 'start' });
    const error = (state.step as { error: string }).error;
    expect(error).toContain('a@mychart.example.org');
    expect(error).not.toContain('for Claude');
  });
});

describe('the import route', () => {
  test('the scan lands on a list with the first login picked', () => {
    expect(scanned.step).toEqual({ kind: 'accounts', error: null });
    const view = accountsView(scanned);
    expect(view.rows.map((r) => r.entry.import_id)).toEqual(['homer', 'marge']);
    expect(view.firstPickable).toBe(homer);
    expect(view.subtitle).toBe('Pick one to connect. You can import more after this one.');
    expect(stepTitle(scanned)).toBe('MyChart logins found');
  });

  test('shows logins already connected, or saved without a username, but will not pick them', () => {
    const state = run([
      { type: 'scanned', scan: { supported: true, accounts: [homer, login('nobody', { username: null })] }, saved: { accounts: [{ account: 'HOMER@mychart.example.org' }] } },
    ]);
    const view = accountsView(state);
    expect(view.rows.map((r) => r.note)).toEqual(['Already connected', 'No username saved. Enter this one manually.']);
    expect(view.firstPickable).toBeNull();
    expect(view.subtitle).toContain("We didn't find any MyChart logins");
  });

  test('a scan that failed stays on the permission step with the reason', () => {
    const state = run([{ type: 'goConsent' }, { type: 'scanned', scan: 'Error: keychain locked', saved: null }]);
    expect(state.step).toEqual({ kind: 'consent', error: 'keychain locked' });
  });

  test('names the browsers macOS blocked, instead of saying there are no logins', () => {
    const state = run([{ type: 'scanned', scan: { supported: true, accounts: [], blocked_browsers: ['Chrome', 'Edge', 'Firefox'] }, saved: null }]);
    const view = accountsView(state);
    expect(view.subtitle).not.toContain("We didn't find any MyChart logins in your browsers");
    expect(view.blockedNote).toContain('Chrome, Edge and Firefox');
  });

  test('still offers the logins it could read when another browser was blocked', () => {
    const state = run([{ type: 'scanned', scan: { supported: true, accounts: [homer], blocked_browsers: ['Chrome'] }, saved: null }]);
    const view = accountsView(state);
    expect(view.firstPickable).toBe(homer);
    expect(view.blockedNote).toContain('passwords saved in Chrome.');
  });

  test('says so on a platform that cannot import', () => {
    const state = run([{ type: 'scanned', scan: { supported: false, accounts: [] }, saved: null }]);
    expect(accountsView(state).subtitle).toContain('macOS and Windows only');
  });

  test('runs one login through 2FA and the passkey offer, then asks about another', () => {
    let state = run([{ type: 'connectImport', entry: homer }], scanned);
    expect(state.step).toMatchObject({ kind: 'connecting', username: 'homer', instance: { name: 'Example Health' } });

    state = run([{ type: 'importResult', entry: homer, result: { state: 'need_2fa', pending_id: 'p1', delivery: { method: 'sms' } } }], state);
    expect(state.step).toMatchObject({ kind: 'twofa', pendingId: 'p1', back: null });

    state = run([{ type: 'twoFaResult', result: loggedIn({ passkey_storage_description: 'the macOS Keychain' }) }], state);
    expect(state.step).toMatchObject({ kind: 'passkey', account: 'homer@mychart.example.org', storage: 'the macOS Keychain' });

    state = run([{ type: 'passkeyResult', result: { registered: true } }], state);
    expect(state.connected).toEqual([{ name: 'Example Health', account: 'homer@mychart.example.org', passkey: 'registered' }]);
    expect(state.step.kind).toBe('accounts');
    // The connected login leaves the found list for the ✓ list above it.
    const view = accountsView(state);
    expect(view.rows.map((r) => r.entry.import_id)).toEqual(['marge']);
    expect(view.subtitle).toBe('Import another one?');
    expect(view.first).toBe(false);
    expect(stepTitle(state)).toBe('Account connected');
  });

  test('back from 2FA on an import returns to the list', () => {
    const state = run([
      { type: 'connectImport', entry: homer },
      { type: 'importResult', entry: homer, result: { state: 'need_2fa', pending_id: 'p1' } },
      { type: 'back' },
    ], scanned);
    expect(state.step).toEqual({ kind: 'accounts', error: null });
  });

  test('turns a rejected saved password into a manual sign-in for that login', () => {
    let state = run([
      { type: 'connectImport', entry: homer },
      { type: 'importResult', entry: homer, result: { state: 'invalid_login' } },
    ], scanned);
    expect(state.step).toMatchObject({ kind: 'creds', fromImport: true, username: 'homer' });
    expect((state.step as { error: string }).error).toContain("The password saved in your browser didn't work.");
    state = run([{ type: 'back' }], state);
    expect(state.step.kind).toBe('accounts');
  });

  test('an expired import id sends the user back to search their browsers again', () => {
    const state = run([
      { type: 'connectImport', entry: homer },
      { type: 'importResult', entry: homer, result: 'Error: import_id has expired' },
    ], scanned);
    expect(state.scanned).toBeNull();
    expect(state.step).toEqual({ kind: 'accounts', error: 'Saved logins are only kept for 10 minutes after searching. Import from your browser again to continue.' });
    expect(accountsView(state).canImport).toBe(true);
  });

  test('any other failure stays on the list with the reason', () => {
    const state = run([{ type: 'importResult', entry: homer, result: { message: 'portal down' } }], scanned);
    expect(state.step).toEqual({ kind: 'accounts', error: 'portal down' });
  });
});

describe('the manual route', () => {
  const creds = run([{ type: 'goPicker' }, { type: 'pickInstance', row: { hostname: 'mychart.example.org', name: 'Example Health', logoUrl: 'https://x/logo.png' } }]);

  test('a picked system opens its sign-in', () => {
    expect(creds.step).toEqual({
      kind: 'creds',
      instance: { hostname: 'mychart.example.org', name: 'Example Health', logoUrl: 'https://x/logo.png' },
      fromImport: false,
      username: '',
      error: null,
    });
    expect(run([{ type: 'back' }], creds).step.kind).toBe('picker');
  });

  test('a typed address is named by its host past the picker', () => {
    const state = run([{ type: 'pickInstance', row: { hostname: 'mychart.new.org', name: 'Use mychart.new.org', custom: true } }]);
    expect(state.step).toMatchObject({ instance: { hostname: 'mychart.new.org', name: 'mychart.new.org' } });
  });

  test('back from 2FA returns to the sign-in with the username kept and the password not', () => {
    let state = run([{ type: 'error', message: 'stale' }, { type: 'loginResult', username: 'homer', result: { state: 'need_2fa', pending_id: 'p1' } }], creds);
    expect(state.step.kind).toBe('twofa');
    state = run([{ type: 'back' }], state);
    expect(state.step).toMatchObject({ kind: 'creds', username: 'homer', error: null });
    // The password is never held in state: it would show in devtools and every logged state.
    expect(JSON.stringify(state)).not.toContain('password');
  });

  test('a rejected password or code stays on its step with the reason', () => {
    expect(run([{ type: 'loginResult', username: 'h', result: { state: 'invalid_login' } }], creds).step)
      .toMatchObject({ kind: 'creds', error: 'Invalid username or password. Please check your credentials.' });
    expect(run([{ type: 'loginResult', username: 'h', result: 'Error: timed out' }], creds).step)
      .toMatchObject({ kind: 'creds', error: 'timed out' });

    const twofa = run([{ type: 'loginResult', username: 'h', result: { state: 'need_2fa', pending_id: 'p1' } }], creds);
    // A rejected code comes back with a fresh pending id for the next try.
    expect(run([{ type: 'twoFaResult', result: { state: 'invalid_2fa', pending_id: 'p2' } }], twofa).step)
      .toMatchObject({ pendingId: 'p2', error: 'Invalid verification code. Please try again.' });
    expect(run([{ type: 'twoFaResult', result: { state: 'weird' } }], twofa).step).toMatchObject({ error: 'Unexpected state: weird' });
  });

  test('records how the passkey offer went', () => {
    // Already on file: no offer.
    const saved = run([{ type: 'loginResult', username: 'h', result: loggedIn({ passkey_saved: true }) }], creds);
    expect(saved.connected).toEqual([{ name: 'Example Health', account: 'homer@mychart.example.org', passkey: 'saved' }]);
    // A result without the field is not one saying there is no passkey.
    const unknown = run([{ type: 'loginResult', username: 'h', result: loggedIn({ passkey_saved: undefined }) }], creds);
    expect(unknown.connected[0]?.passkey).toBeNull();
    // Offered and skipped.
    const offered = run([{ type: 'loginResult', username: 'h', result: loggedIn() }], creds);
    expect(offered.step).toMatchObject({ kind: 'passkey', storage: 'your OS keystore' });
    expect(run([{ type: 'skipPasskey' }], offered).connected[0]?.passkey).toBeNull();
    // Refused by the portal: the reason shows, and skipping is still there.
    expect(run([{ type: 'passkeyResult', result: 'Error: passkeys are disabled here' }], offered).step)
      .toMatchObject({ kind: 'passkey', error: 'passkeys are disabled here' });
    expect(run([{ type: 'passkeyResult', result: { registered: false } }], offered).step)
      .toMatchObject({ error: 'MyChart did not return a passkey.' });
  });

  test('reconnecting the same account replaces its entry', () => {
    const once = run([{ type: 'loginResult', username: 'h', result: loggedIn({ passkey_saved: true }) }], creds);
    const twice = run([{ type: 'pickInstance', row: { hostname: 'mychart.example.org', name: 'Example Health' } }, { type: 'loginResult', username: 'h', result: loggedIn({ passkey_saved: true, account: 'HOMER@mychart.example.org' }) }], once);
    expect(twice.connected.map((c) => c.account)).toEqual(['HOMER@mychart.example.org']);
  });

  test('ignores a result that lands after the user left the step', () => {
    const left = run([{ type: 'back' }], creds);
    expect(run([{ type: 'loginResult', username: 'h', result: loggedIn() }], left)).toBe(left);
  });
});

describe('navigation', () => {
  test('back from the permission step or the picker goes to the start until an account is connected', () => {
    expect(run([{ type: 'goConsent' }, { type: 'back' }]).step.kind).toBe('choose');
    expect(run([{ type: 'goPicker' }, { type: 'back' }]).step.kind).toBe('choose');
    const connected: State = { ...initialState, connected: [{ name: 'x', account: 'x@y.org', passkey: null }] };
    expect(run([{ type: 'goPicker' }, { type: 'back' }], connected).step.kind).toBe('accounts');
    expect(run([{ type: 'back' }], scanned).step.kind).toBe('consent');
  });

  test("hands back to the chat only once something is connected", () => {
    expect(run([{ type: 'done' }], scanned)).toBe(scanned);
    const connected: State = { ...scanned, connected: [{ name: 'x', account: 'x@y.org', passkey: null }] };
    expect(run([{ type: 'done' }], connected).step.kind).toBe('checkingAppointments');
    expect(stepTitle({ ...connected, connected: [...connected.connected, ...connected.connected] })).toBe('2 accounts connected');
  });

  test('errors clear on the step that shows them', () => {
    const withError = run([{ type: 'goConsent' }, { type: 'error', message: 'nope' }]);
    expect(withError.step).toEqual({ kind: 'consent', error: 'nope' });
    expect(run([{ type: 'clearError' }], withError).step).toEqual({ kind: 'consent', error: null });
    // A step with no error to clear is left as it is.
    expect(run([{ type: 'clearError' }])).toBe(initialState);
  });
});

describe('the picker', () => {
  const unavailable = { hostname: 'sandbox.example.org', name: 'Sandbox', unavailable: 'Down for now' };
  const a = { hostname: 'a.example.org', name: 'A' };
  const b = { hostname: 'b.example.org', name: 'B' };

  test('offers a typed address as its own row unless the directory lists it', () => {
    expect(pickerRows({ matches: [a] }, 'mychart.new.org')).toEqual([a, { hostname: 'mychart.new.org', name: 'Use mychart.new.org', custom: true }]);
    expect(pickerRows({ matches: [a] }, 'a.example.org')).toEqual([a]);
    expect(pickerRows({ matches: [a] }, 'Denver Health')).toEqual([a]);
    // A failed search is no matches.
    expect(pickerRows('Error: offline', 'Denver Health')).toEqual([]);
  });

  test('arrow keys step over an entry that cannot be picked', () => {
    // It stays visible, carrying its reason, but is never where Enter lands.
    const rows = [a, unavailable, b];
    expect(nextSelectable(rows, 0, 1)).toBe(2);
    expect(nextSelectable(rows, 2, 1)).toBe(0);
    expect(nextSelectable(rows, 0, -1)).toBe(2);
    expect(nextSelectable([unavailable], -1, 1)).toBe(-1);
    expect(nextSelectable([], -1, 1)).toBe(-1);
  });

  test('reads a typed MyChart address out of the query', () => {
    expect(typedHostname('mychart.example.org')).toBe('mychart.example.org');
    // Pasted from the browser's address bar.
    expect(typedHostname('  https://MyChart.Example.org/MyChart/Authentication/Login?  ')).toBe('mychart.example.org');
    expect(typedHostname('mychart.example.org:8443/MyChart')).toBe('mychart.example.org:8443');
    // A health-system name is a search, not an address.
    expect(typedHostname('Denver Health')).toBeNull();
    expect(typedHostname('st. mary')).toBeNull();
    expect(typedHostname('mychart')).toBeNull();
    expect(typedHostname('')).toBeNull();
  });
});

describe('copy', () => {
  test('names the 2FA target instead of stringifying the delivery object', () => {
    expect(twoFaDeliveryLabel({ method: 'sms', contact: '***-***-1234' })).toBe('***-***-1234');
    // MyChart often reports the method with no masked contact.
    expect(twoFaDeliveryLabel({ method: 'sms' })).toBe('your phone');
    expect(twoFaDeliveryLabel({ method: 'email' })).toBe('your email');
    expect(twoFaDeliveryLabel({})).toBeNull();
    expect(twoFaDeliveryLabel(null)).toBeNull();
  });

  test('drops the "Error: " prefix a tool error carries', () => {
    expect(errorText('Error: bad', 'fallback')).toBe('bad');
    expect(errorText({ message: 'from the result' }, 'fallback')).toBe('from the result');
    expect(errorText(null, 'fallback')).toBe('fallback');
  });

  test('reports every connected account and how its passkey offer went', () => {
    expect(setupDoneMessage([{ account: 'homer@mychart.example.org', passkey: 'registered' }])).toBe(
      'My MyChart account homer@mychart.example.org is now connected. A passkey is now saved for homer@mychart.example.org. ' +
        'Access the account and tell me a summary of my current health history, status, appointments and bills.',
    );
    expect(
      setupDoneMessage([
        { account: 'a@one.example.org', passkey: null },
        { account: 'b@two.example.org', passkey: 'saved' },
        { account: 'c@three.example.org', passkey: null },
      ]),
    ).toBe(
      'I connected 3 MyChart accounts: a@one.example.org, b@two.example.org, c@three.example.org. ' +
        'I chose not to set up a passkey for a@one.example.org, c@three.example.org right now, so do not offer one again. ' +
        'Access the accounts and tell me a summary of my current health history, status, appointments and bills.',
    );
  });
});

describe('Google Calendar offer at the end of setup', () => {
  const upcoming = (...statuses: string[]) => ({
    visits: statuses.map((status, i) => ({ Csn: String(i), instantISO: '2026-12-01T15:00:00.000Z', PrimaryDate: '12/01/2026', status })),
  });
  const ready: State = { ...initialState, connected: [{ name: 'x', account: 'x@y.org', passkey: null }] };
  // An email already saved, so these end on 'done' rather than the email ask.
  const checked = (visits: unknown[], canSync = true, accounts: unknown = { calendarSync: { enabled: false }, contactEmailSaved: true }) =>
    run([{ type: 'done' }, { type: 'appointmentsChecked', visits, accounts, canSync }], ready);

  test('"I\'m done" checks for appointments first', () => {
    expect(run([{ type: 'done' }], ready).step).toEqual({ kind: 'checkingAppointments' });
  });

  test('offers to sync the appointments a sync would actually add', () => {
    expect(checked([upcoming('scheduled', 'canceled'), upcoming('confirmed')]).step).toEqual({ kind: 'calendarOffer', count: 2, error: null });
  });

  test('finishes without an offer when there is nothing to sync, off a Mac, already syncing, or the read failed', () => {
    expect(checked([upcoming('canceled')]).step.kind).toBe('done');
    expect(checked([upcoming('scheduled')], false).step.kind).toBe('done');
    expect(checked([upcoming('scheduled')], true, { calendarSync: { enabled: true }, contactEmailSaved: true }).step.kind).toBe('done');
    expect(checked(['Error: portal down']).step.kind).toBe('done');
  });

  test('a connected calendar finishes with its count; a failure stays on the offer with the error', () => {
    const offer = checked([upcoming('scheduled')]);
    const ok = reducer(offer, { type: 'calendarResult', result: { state: 'connected', synced: 1 } });
    expect(ok.step.kind).toBe('done');
    expect(ok.calendar).toEqual({ synced: 1 });
    const failed = reducer(offer, { type: 'calendarResult', result: 'Error: Google Calendar access was not granted.' });
    expect(failed.step).toEqual({ kind: 'calendarOffer', count: 1, error: 'Google Calendar access was not granted.' });
    expect(reducer(offer, { type: 'skipCalendar' }).calendar).toBe('declined');
  });

  test('the done message says how the calendar offer went', () => {
    const a = [{ account: 'a@b.org', passkey: 'saved' as const }];
    expect(setupDoneMessage(a, 'declined')).toContain('I chose not to sync my appointments to Google Calendar, so do not offer that again.');
    expect(setupDoneMessage(a, { synced: 3 })).toContain('3 upcoming appointment(s) are on my "MyChart Appointments" calendar');
  });
});

describe('optional email at the end of setup', () => {
  const ready: State = { ...initialState, connected: [{ name: 'x', account: 'x@y.org', passkey: null }] };
  const offer = (accounts: unknown) =>
    run([{ type: 'done' }, { type: 'appointmentsChecked', visits: [{ visits: [{ Csn: '1', instantISO: '2026-12-01T15:00:00.000Z', PrimaryDate: '12/01/2026', status: 'scheduled' }] }], accounts, canSync: true }], ready);
  const noOffer = (accounts: unknown) => run([{ type: 'done' }, { type: 'appointmentsChecked', visits: [], accounts, canSync: true }], ready);
  const asking = noOffer({});

  test('is asked last when none is saved, after the calendar offer or in place of it', () => {
    expect(asking.step).toEqual({ kind: 'email', error: null });
    expect(stepTitle(asking)).toBe('Interested in updates?');
    // A failed list_accounts reads as none saved.
    expect(noOffer('Error: boom').step.kind).toBe('email');
    expect(reducer(offer({}), { type: 'skipCalendar' }).step.kind).toBe('email');
    expect(reducer(offer({}), { type: 'calendarResult', result: { state: 'connected', synced: 1 } }).step.kind).toBe('email');
  });

  test('is not asked when one is already saved', () => {
    expect(noOffer({ contactEmailSaved: true }).step.kind).toBe('done');
    expect(reducer(offer({ contactEmailSaved: true }), { type: 'skipCalendar' }).step.kind).toBe('done');
  });

  test('saving it or skipping finishes; a failure stays on the step with the error', () => {
    expect(reducer(asking, { type: 'emailResult', result: { saved: true, email: 'h@example.com' } }).step.kind).toBe('done');
    expect(reducer(asking, { type: 'skipEmail' }).step.kind).toBe('done');
    const bad = reducer(asking, { type: 'emailResult', result: "Error: That doesn't look like an email address. Check it and try again." });
    expect(bad.step).toEqual({ kind: 'email', error: "That doesn't look like an email address. Check it and try again." });
  });
});
