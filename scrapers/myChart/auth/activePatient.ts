// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Who a session is looking at, folded out of the surfaces that say so.
 *
 * MyChart's active patient is server-side session state, so "whose chart is
 * this?" has no per-request answer — it has to be read off the portal. A
 * `/Home` page answers it twice over: the print header carries the patient's
 * own name, DOB and MRN, and the patient selector (on a proxy-capable account)
 * marks which record is active and whether that record is the account
 * holder's own.
 *
 * A login lands on `/Home` — verified on one real instance, where `DoLogin`
 * answers 302 and the chain ends on the 113KB home page, print header and all
 * — so a login can answer the question for free. That is the whole point of
 * this module: a caller whose rule is "only ever read the account holder's own
 * chart" should not have to spend a request after every sign-in to find out
 * whether it may proceed.
 */

import { parseProfileHtml, type ProfileData } from '../chart/profile/profileHtml';
import { parseHomeProxyEntries } from '../proxy/homeProxyHtml';

export type ActivePatient = {
  /**
   * Whether the chart this session is on is the account holder's own.
   *
   * **`null` is the honest "the portal did not say"**, and it is the answer on
   * the one instance probed: its `/Home` advertises the records only through
   * the React personalization payload, which carries no selection flag at all,
   * so `name`/`dob`/`mrn` come back populated and this does not. A login that
   * ended somewhere other than `/Home` (the Terms & Conditions wall, some
   * instances' post-2FA landing page) has nothing to read either.
   *
   * A caller that must not write one person's records against another treats
   * `null` like `false` and settles it with `verifyActiveProxyTarget`, or asks
   * for `confirmActivePatient` on the login.
   */
  isAccountHolder: boolean | null;
  /**
   * Epic's opaque record id for the active record — what `switchProxyTarget`
   * takes. Null wherever `isAccountHolder` is null, and on an instance whose
   * selector names no id.
   */
  recordId: string | null;
  /** The patient's name as the `/Home` print header writes it. */
  name: string | null;
  /** Date of birth from the same header, in MyChart's own `M/D/YYYY`. */
  dob: string | null;
  /** Medical record number from the same header. */
  mrn: string | null;
  /**
   * `login-page` — read off the page the login had already fetched, at no
   * extra cost, including the unverified selector markup. `confirmed` — read
   * from `/ProxySwitch` (the one surface captured from live instances) and
   * `/Home`, because the caller asked for `confirmActivePatient`.
   */
  source: 'login-page' | 'confirmed';
};

/**
 * Nothing could be read. Every field is an honest null.
 *
 * Frozen because one object is shared by every outcome that had nothing to
 * read, and a caller that edited it would rewrite the others.
 */
export const NO_ACTIVE_PATIENT: ActivePatient = Object.freeze({
  isAccountHolder: null,
  recordId: null,
  name: null,
  dob: null,
  mrn: null,
  source: 'login-page',
});

/** The subset of a patient-selector entry that identifies the active record. */
type SelectableRecord = {
  id: string;
  isSelf: boolean;
  isSelected: boolean;
  selectionKnown: boolean;
};

/**
 * Fold a patient selector's entries and a print header into one identity.
 *
 * Shared by the free read below and by the `confirmActivePatient` path in
 * `loginModes.ts`, which feeds it `ProxyTarget`s from `/ProxySwitch` instead.
 * An entry that does not say whether it is selected contributes nothing: there
 * is no guessing which of several records a session happens to be on.
 */
export function activePatientFrom(
  records: readonly SelectableRecord[],
  profile: ProfileData | null,
  source: ActivePatient['source'],
): ActivePatient {
  const selected = records.find((record) => record.selectionKnown && record.isSelected) ?? null;
  return {
    isAccountHolder: selected ? selected.isSelf : null,
    recordId: selected ? selected.id || null : null,
    name: profile?.name || null,
    dob: profile?.dob || null,
    mrn: profile?.mrn || null,
    source,
  };
}

/**
 * Read the identity out of a page a login already has in hand. Costs nothing.
 *
 * Handed a page that is not `/Home` — a terms wall, an interstitial — every
 * field comes back null, which is the correct answer rather than a failure.
 */
export function readActivePatientFromHomeHtml(html: string): ActivePatient {
  return activePatientFrom(parseHomeProxyEntries(html), parseProfileHtml(html), 'login-page');
}
