// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * What a login can say about whose chart it landed on, read off the page it
 * already has. The cases that matter are the ones where the answer is "I don't
 * know": a page that is not /Home, and the script-block surface that lists the
 * records without saying which is active. Both must read as null — a consumer
 * storing records against a named person has to be able to tell "this is the
 * account holder" from "nobody said".
 */

import { describe, it, expect } from 'bun:test';
import { readActivePatientFromHomeHtml, activePatientFrom } from '../activePatient';

const PRINT_HEADER =
  '<div class="printheader">Name: Homer Jay Simpson | DOB: 05/12/1956 | MRN: 742 | PCP: Dr. Julius Hibbert, MD</div>';
const BART_HEADER =
  '<div class="printheader">Name: Bartholomew JoJo Simpson | DOB: 04/01/2013 | MRN: 915 | PCP: Dr. Julius Hibbert, MD</div>';

/** The anchor markup fake-mychart renders, and that `/Home` discovery parses. */
function anchor({ id, name, self, active }: { id: string; name: string; self: boolean; active: boolean }): string {
  const href = self
    ? '/MyChart/inside.asp'
    : `/MyChart/inside.asp?mode=proxyswitch&action=switchcontext&src=0&eid=${id}`;
  const label = self ? 'Access your record' : `Access ${name}'s record`;
  return `<a class="proxySubjectLink${active ? ' currentContext' : ''}" data-id="${id}" href="${href}" aria-label="${label}">`
    + `<span class="proxySelectorDropDownNameEllipsis">${name}</span></a>`;
}

const SELF = { id: 'WP-SELF-1', name: 'Homer Jay Simpson', self: true };
const BART = { id: 'WP-BART-1', name: 'Bart Simpson', self: false };

describe('readActivePatientFromHomeHtml', () => {
  it('reports the account holder, with the identity off the print header', () => {
    const html = PRINT_HEADER + anchor({ ...SELF, active: true }) + anchor({ ...BART, active: false });
    expect(readActivePatientFromHomeHtml(html)).toEqual({
      isAccountHolder: true,
      recordId: 'WP-SELF-1',
      name: 'Homer Jay Simpson',
      dob: '05/12/1956',
      mrn: '742',
      source: 'login-page',
    });
  });

  it('reports a proxy record as not the account holder', () => {
    const html = BART_HEADER + anchor({ ...SELF, active: false }) + anchor({ ...BART, active: true });
    const active = readActivePatientFromHomeHtml(html);
    expect(active.isAccountHolder).toBe(false);
    expect(active.recordId).toBe('WP-BART-1');
    expect(active.name).toBe('Bartholomew JoJo Simpson');
  });

  it('says nothing about who is active on the script-block surface, which carries no selection flag', () => {
    const html = PRINT_HEADER
      + '<script>EpicPx.ReactContext.personalizations.proxySubjects.push({displayName:"Homer Jay Simpson",'
      + 'id:{type:"INTERNAL",value:"WP-SELF-1"},isSelf:!0});'
      + 'EpicPx.ReactContext.personalizations.proxySubjects.push({displayName:"Bart Simpson",'
      + 'id:{type:"INTERNAL",value:"WP-BART-1"}});</script>';
    const active = readActivePatientFromHomeHtml(html);
    expect(active.isAccountHolder).toBeNull();
    expect(active.recordId).toBeNull();
    // The header still identifies the chart, which is most of what a caller wanted.
    expect(active.name).toBe('Homer Jay Simpson');
  });

  it('says nothing when the page carries no patient selector at all', () => {
    const active = readActivePatientFromHomeHtml(PRINT_HEADER);
    expect(active.isAccountHolder).toBeNull();
    expect(active.name).toBe('Homer Jay Simpson');
  });

  it('is all nulls on a page that is not /Home, rather than a failure', () => {
    const active = readActivePatientFromHomeHtml('<html><body>Terms and Conditions</body></html>');
    expect(active).toEqual({
      isAccountHolder: null,
      recordId: null,
      name: null,
      dob: null,
      mrn: null,
      source: 'login-page',
    });
  });
});

describe('activePatientFrom', () => {
  it('ignores a record whose selection flag the portal never reported', () => {
    const records = [
      { id: 'WP-SELF-1', isSelf: true, isSelected: true, selectionKnown: false },
      { id: 'WP-BART-1', isSelf: false, isSelected: false, selectionKnown: false },
    ];
    expect(activePatientFrom(records, null, 'confirmed').isAccountHolder).toBeNull();
  });

  it('carries the source through, so a caller can tell a confirmed read from a free one', () => {
    const records = [{ id: 'WP-SELF-1', isSelf: true, isSelected: true, selectionKnown: true }];
    const active = activePatientFrom(records, { name: 'Marge Bouvier Simpson', dob: '03/19/1956', mrn: '743', pcp: '' }, 'confirmed');
    expect(active).toEqual({
      isAccountHolder: true,
      recordId: 'WP-SELF-1',
      name: 'Marge Bouvier Simpson',
      dob: '03/19/1956',
      mrn: '743',
      source: 'confirmed',
    });
  });
});
