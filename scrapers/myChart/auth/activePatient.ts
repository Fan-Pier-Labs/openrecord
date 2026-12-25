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

import { parseProfileHtml } from '../chart/profile/profileHtml';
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
   * `null` like `false`, and settles it itself if it needs to:
   * `discoverProxyTargets` reads `/ProxySwitch`, which marks the active record
   * and the account holder's own.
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
});

/**
 * Read the identity out of a page a login already has in hand. Costs nothing.
 *
 * Handed a page that is not `/Home` — a terms wall, an interstitial — every
 * field comes back null, which is the correct answer rather than a failure.
 */
export function readActivePatientFromHomeHtml(html: string): ActivePatient {
  // An entry that does not say whether it is selected contributes nothing:
  // there is no guessing which of several records a session happens to be on.
  const selected = parseHomeProxyEntries(html).find((entry) => entry.selectionKnown && entry.isSelected) ?? null;
  const profile = parseProfileHtml(html);
  return {
    isAccountHolder: selected ? selected.isSelf : null,
    recordId: selected ? selected.id || null : null,
    name: profile?.name || null,
    dob: profile?.dob || null,
    mrn: profile?.mrn || null,
  };
}
