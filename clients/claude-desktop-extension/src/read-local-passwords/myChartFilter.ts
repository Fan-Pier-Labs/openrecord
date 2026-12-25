// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Decide which saved credentials are Epic MyChart logins.
 *
 * Two independent checks, combined as a union:
 *
 *   1. **Directory match** — the hostname is one of the ~1,400 known instances
 *      in `listMyCharts()`, or one of their extra hostnames. Offline, exact,
 *      and free, so it runs against every entry and short-circuits the
 *      network entirely for most real hits.
 *   2. **Redirect probe** — for hosts the directory does not know, follow the
 *      saved URL's redirects and look for Epic's login markup. This is what
 *      catches a health system that renamed or merged: the browser holds the
 *      password against the *old* domain, and the 302 chain lands on the new
 *      one, which the directory does know.
 *
 * An entry that passes neither is dropped. A host we cannot reach is a host we
 * cannot log into either, so offering it would only produce a failed login —
 * and the user can always type the account in by hand, or re-run the import once
 * the portal is back up.
 */

import { createHash } from 'crypto';
import { listMyCharts } from '../../../../scrapers/list-all-mycharts/directory';
import { scraperFetch } from '../../../../scrapers/http';
import type { MyChartCandidate, MyChartConfidence, PasswordStoreEntry } from './types';

/** Hostnames worth probing even though the directory has never heard of them. */
const NAME_HINTS = /mychart|patientportal|patient-portal|patientgateway|myhealth|healthportal|epicmychart/i;

/** How many redirect hops to follow before giving up on a saved URL. */
const MAX_REDIRECTS = 6;

/** Epic's login page marker, present on every instance we have captured. */
const LOGIN_MARKERS = ['mainLoginContent', 'Authentication/Login'];

interface DirectoryEntry {
  name: string;
  hostname: string;
}

let directoryCache: Map<string, DirectoryEntry> | null = null;

/**
 * Hostname → instance, built once from the directory. An organization's extra
 * hostnames count too: a password saved at `mynm.nm.org` is Northwestern's,
 * though Epic lists it under `mychart.cdh.org`, and that name reads nothing
 * like a portal, so the probe below would never try it.
 */
function directory(): Map<string, DirectoryEntry> {
  if (directoryCache) return directoryCache;
  const map = new Map<string, DirectoryEntry>();
  for (const instance of listMyCharts()) {
    for (const hostname of [hostnameOf(instance.url), ...(instance.extraHosts ?? [])]) {
      // A malformed directory row should not break the lookup table.
      if (hostname) map.set(hostname.toLowerCase(), { name: instance.name, hostname: hostname.toLowerCase() });
    }
  }
  directoryCache = map;
  return map;
}

function hostnameOf(url: string): string | null {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Trim a saved URL back to the MyChart mount point.
 *
 * Browsers save whatever page the form was on — `/accesscheck.asp`,
 * `/Authentication/PasswordReset`, `/app/activation/credentials`. Keeping the
 * first path segment keeps the Epic mount (`/MyChart`, `/mychart-prd`) while
 * dropping the rest.
 */
function toMountUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const [, first = ''] = parsed.pathname.split('/');
    parsed.pathname = first ? `/${first}` : '/';
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Follow the redirect chain by hand and report where it ends up.
 *
 * `scraperFetch` deliberately does not follow redirects — it owns the per-host
 * permit, and holding one across a whole chain could deadlock — so each hop is
 * its own call, exactly as `MyChartRequest.makeRequest` does it.
 */
async function probe(url: string): Promise<{ finalUrl: string; isLogin: boolean } | null> {
  let current = url;

  for (let hop = 0; hop < MAX_REDIRECTS; hop++) {
    let response: Response;
    try {
      response = await scraperFetch(current, { redirect: 'manual' });
    } catch {
      return null;
    }

    const location = response.headers.get('location');
    if (response.status >= 300 && response.status < 400 && location) {
      try {
        current = new URL(location, current).toString();
      } catch {
        return null;
      }
      continue;
    }

    if (!response.ok) return { finalUrl: current, isLogin: false };

    let body = '';
    try {
      body = await response.text();
    } catch {
      return { finalUrl: current, isLogin: false };
    }
    return { finalUrl: current, isLogin: LOGIN_MARKERS.some(marker => body.includes(marker)) };
  }

  return { finalUrl: current, isLogin: false };
}

/** Stable id for a credential, so the UI can refer to one without echoing it. */
function candidateKey(hostname: string, user: string | null, pass: string): string {
  return createHash('sha256').update(`${hostname}\0${user ?? ''}\0${pass}`).digest('hex').slice(0, 16);
}

/**
 * Classify decrypted store entries into confirmed MyChart candidates.
 *
 * `probeUnknownHosts: false` makes this entirely offline: no outbound requests,
 * and only hostnames the bundled directory already knows are returned.
 */
export async function classifyMyChartEntries(
  entries: PasswordStoreEntry[],
  options: { probeUnknownHosts?: boolean } = {},
): Promise<MyChartCandidate[]> {
  const probeUnknownHosts = options.probeUnknownHosts ?? true;
  const known = directory();

  // Only decrypted rows with a password can become an account.
  const usable = entries.filter(entry => entry.success && entry.pass);

  const resolved: MyChartCandidate[] = [];
  const toProbe: PasswordStoreEntry[] = [];

  for (const entry of usable) {
    const host = hostnameOf(entry.url);
    if (!host) continue;

    const match = known.get(host);
    if (match) {
      resolved.push({
        ...entry,
        pass: entry.pass!,
        hostname: host,
        confidence: 'directory',
        instanceName: match.name,
        key: candidateKey(host, entry.user, entry.pass!),
      });
      continue;
    }

    // Not a known instance. Probing every saved password would mean ~1000
    // outbound requests, so only URLs that read like a patient portal qualify.
    if (NAME_HINTS.test(entry.url)) toProbe.push(entry);
  }

  // Nothing to probe when host checks are off — directory hits are the answer.
  if (!probeUnknownHosts) return dedupe(resolved);

  for (const entry of toProbe) {
    const host = hostnameOf(entry.url)!;
    const mount = toMountUrl(entry.url);
    const outcome = mount ? await probe(mount) : null;
    if (!outcome) continue; // Host did not respond; we could not log in either.

    const finalHost = hostnameOf(outcome.finalUrl) ?? host;
    // A redirect can land on a host the directory *does* know — that is the
    // renamed-health-system case, and it is a directory match, not a probe one.
    const redirectedInto = known.get(finalHost);
    if (!redirectedInto && !outcome.isLogin) continue;

    resolved.push({
      ...entry,
      pass: entry.pass!,
      hostname: finalHost,
      confidence: redirectedInto ? 'directory' : 'probed',
      ...(redirectedInto ? { instanceName: redirectedInto.name } : {}),
      key: candidateKey(finalHost, entry.user, entry.pass!),
    });
  }

  return dedupe(resolved);
}

/**
 * Collapse duplicates on the **resolved** hostname.
 *
 * Deduping on the saved URL would keep an old domain and the domain it
 * redirects into as two separate accounts for the same login. Username is
 * compared case-insensitively because MyChart logins are.
 */
function dedupe(candidates: MyChartCandidate[]): MyChartCandidate[] {
  const rank: Record<MyChartConfidence, number> = { directory: 0, probed: 1 };
  const best = new Map<string, MyChartCandidate>();

  for (const candidate of candidates) {
    const id = `${candidate.hostname}|${(candidate.user ?? '').toLowerCase()}|${candidate.pass}`;
    const existing = best.get(id);
    if (!existing || rank[candidate.confidence] < rank[existing.confidence]) best.set(id, candidate);
  }

  return [...best.values()].sort(
    (a, b) => rank[a.confidence] - rank[b.confidence] || a.hostname.localeCompare(b.hostname),
  );
}
