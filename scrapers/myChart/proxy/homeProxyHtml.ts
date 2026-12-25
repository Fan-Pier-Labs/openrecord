// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The patient-selector surfaces on a `/Home` page, parsed and nothing more.
 *
 * Pure so the login flow can read the page it already fetched (see
 * `../auth/activePatient.ts`) without pulling in the post-login request
 * machinery that `proxyContext.ts` needs.
 *
 * ⚠️ What a live instance actually serves, probed on one real Epic instance
 * (a US health system, on an account with a single record; the host is not
 * named here — it would say whose chart was read):
 *
 * - **The anchors were not there at all** — no `proxySubjectLink`, no
 *   `currentContext`, no `data-id`, no `switchcontext` href, anywhere in a
 *   113KB `/Home`. Their class names are still inferred from an old PR's
 *   guesses, and are now known to be absent on one instance.
 * - **The script payload is real**, but its shape is not the one guessed: it
 *   carries `ids:` — an array of 18 typed identifiers, several of them per-site
 *   MRNs — where this parser looks for a singular `id:`, and it carries **no
 *   `isSelf` flag and no selection flag of any kind**. The `id` regex below
 *   matches the `INTERNAL` element inside that array, so it works, but by luck.
 *
 * So `selectionKnown: false` on a script-block entry is confirmed right, and
 * the `isSelf` fallback is confirmed wrong — with no flag and an `INTERNAL` id
 * present it answers `false` for the account holder's own record. Nothing
 * reading `activePatient` sees that (an entry with `selectionKnown: false` is
 * ignored), but `discoverProxyTargets`' HTML fallback does, which is why
 * resolving "self" off this surface fails closed rather than resolving. Fixing
 * that means changing the payload fake-mychart serves too, so it is not in
 * this change.
 *
 * The confirmed surface remains the `/ProxySwitch` JSON. An unrecognised page
 * has to read as "no opinion", never as "no proxy access".
 */

import * as cheerio from 'cheerio';

export type HomeProxyEntry = {
  id: string;
  displayName: string;
  isSelf: boolean;
  isSelected: boolean;
  /**
   * Whether `isSelected` came from the page at all. The script-block surface
   * carries no selection flag, so its entries report false — and false must
   * not be read as "this record is not active".
   */
  selectionKnown: boolean;
  /** The anchor's raw `href`, empty for a script-block entry. */
  href: string;
};

/** The records a `/Home` page advertises, in the order the page lists them. */
export function parseHomeProxyEntries(html: string): HomeProxyEntry[] {
  const $ = cheerio.load(html);
  const entries: HomeProxyEntry[] = [];

  $('.proxySubjectLink').each((_, el) => {
    const link = $(el);
    const displayName = link.find('.proxySelectorDropDownNameEllipsis').first().text().trim();
    const id = (link.attr('data-id') || '').trim();
    const href = link.attr('href') || '';
    const isSelected = link.hasClass('currentContext');
    // Self is NOT "the one without an id" — the account holder's record has a
    // real id too. What distinguishes it is that its link does not carry the
    // switch-context query, which is the one thing the confirmed `/ProxySwitch`
    // payload tells us about link shape: proxies get `mode=proxyswitch&…&eid=`,
    // self gets a bare page URL.
    const looksLikeProxySwitch = /mode=proxyswitch|[?&]eid=/i.test(href);
    const isSelf = href.includes('mode=self')
      || /access your record/i.test(link.attr('aria-label') || '')
      || (!!href && !looksLikeProxySwitch);

    if (!displayName) return;
    entries.push({
      id,
      displayName,
      isSelf,
      isSelected,
      // The anchor markup marks the active record with `currentContext`, so the
      // absence of that class is a real "not selected", not a missing signal.
      selectionKnown: true,
      href,
    });
  });

  // Last-resort fallback: the React personalization payload. It lists the
  // records but says nothing about which one is active, hence selectionKnown.
  const scriptRegex = /EpicPx\.ReactContext\.personalizations\.proxySubjects\.push\((\{[\s\S]*?\})\);/g;
  let match: RegExpExecArray | null;
  while ((match = scriptRegex.exec(html)) !== null) {
    const block = match[1]!; // the regex's one capture group is non-optional
    const displayName = (/displayName:"([^"]+)"/.exec(block))?.[1] || '';
    const id = (/\{type:"INTERNAL",value:"([^"]+)"\}/.exec(block))?.[1] || '';
    if (!displayName) continue;
    // Prefer an explicit self flag (`isSelf:!0` once minified) — which the one
    // instance probed does not emit at all. Falling back to "has no id" is a
    // last resort and is known to be wrong wherever the account holder carries
    // a real id, which is every instance measured so far.
    const selfFlag = /\bisSelf:\s*(!0|true)/.test(block);
    const isSelf = selfFlag || !id;
    entries.push({ id, displayName, isSelf, isSelected: false, selectionKnown: false, href: '' });
  }

  return entries;
}
