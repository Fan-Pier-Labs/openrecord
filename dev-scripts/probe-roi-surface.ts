// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Diagnostic: re-derive the release-of-information contract from Epic's own
 * shipped client, across the instance directory.
 *
 * This is the evidence behind `scrapers/myChart/chart/ehiExport/` and
 * `scrapers/myChart/chart/requestedRecords/`. Neither scraper's response shape
 * comes from a capture — no capture archive holds one — so both are built from
 * the field names Epic's React bundles destructure off the payload. That claim
 * goes stale the week Epic ships, and this is how it is checked again.
 *
 * Nothing here submits a credential or touches a chart. The two bundles are
 * static files an anonymous browser downloads before anyone logs in:
 * `/<mount>/scripts/lib/pxbuild/epic.px.client.<activity>.js` (see
 * `scrapers/SCRAPING.md`).
 *
 * Usage:
 *   bun dev-scripts/probe-roi-surface.ts                  # 45 hosts, evenly sampled
 *   bun dev-scripts/probe-roi-surface.ts --limit 200
 *   bun dev-scripts/probe-roi-surface.ts --hosts https://www.mykelseyonline.com/MyChart/ --verbose
 */
import { scraperFetch } from '../scrapers/http';
import instances from '../scrapers/list-all-mycharts/mychart-instances.json';

const BUNDLES = ['release-of-information', 'requested-records'] as const;

/** What a bundle is asked about. A path it no longer names is the signal worth seeing. */
const EXPECTED: Record<(typeof BUNDLES)[number], string[]> = {
  'release-of-information': [
    '/api/release-of-information/GetEHIETemplates',
    '/api/release-of-information/GetEHIELegalText',
    '/api/release-of-information/CreateROIRelease',
  ],
  'requested-records': [
    '/api/requested-records/GetReleaseRecords',
    '/api/requested-records/CancelRelease',
  ],
};

/** Request/response field names the scrapers depend on, per bundle. */
const FIELDS: Record<(typeof BUNDLES)[number], string[]> = {
  'release-of-information': ['templateID', 'patientComment', 'isEhie', 'isNoBuildEhie', 'existingEHIE', 'ehieTemplates'],
  'requested-records': [
    'pendingReleases', 'currentReleases', 'pastReleases', 'releaseId', 'documentId',
    'packageName', 'expireDateAndTime', 'isDownloadable', 'isEncrypted',
  ],
};

/** The download link, which the bundle builds by string concatenation. */
const DOWNLOAD_PREFIX = '/Documents/Released/Download?releaseId=';

/** Epic's `ReleaseStatus`, minified. A change here changes what `statusName` means. */
const STATUS_ENUM =
  /Submitted="1",.\.Available="2",.\.Revoked="3",.\.Expired="4",.\.Failed="5",.\.FailedFileSize="6",.\.PendingProcessing="7",.\.InProgress="8",.\.Complete="9"/;

type HostResult = {
  host: string;
  /** Per bundle: the expected paths and fields it does NOT name. */
  missing: Record<string, string[]>;
  hasDownloadLink: boolean;
  hasStatusEnum: boolean;
};

async function readBundle(base: string, bundle: string): Promise<string | null> {
  const res = await scraperFetch(`${base}scripts/lib/pxbuild/epic.px.client.${bundle}.js`);
  if (!res.ok) return null;
  const body = await res.text();
  // A mount that is really a login path serves an HTML page with a 200.
  return body.includes('makeRequest') ? body : null;
}

async function probe(url: string): Promise<HostResult | { host: string; skipped: string }> {
  const base = url.endsWith('/') ? url : `${url}/`;
  const host = new URL(base).host;
  const bodies: Partial<Record<string, string>> = {};
  for (const bundle of BUNDLES) {
    try {
      const body = await readBundle(base, bundle);
      if (body) bodies[bundle] = body;
    } catch {
      // A host that is gone, blocked or wedged: not evidence either way.
    }
  }
  if (Object.keys(bodies).length < BUNDLES.length) return { host, skipped: 'bundles not served' };

  const missing: Record<string, string[]> = {};
  for (const bundle of BUNDLES) {
    const body = bodies[bundle]!;
    missing[bundle] = [...EXPECTED[bundle], ...FIELDS[bundle]].filter((needle) => !body.includes(needle));
  }
  const records = bodies['requested-records']!;
  return { host, missing, hasDownloadLink: records.includes(DOWNLOAD_PREFIX), hasStatusEnum: STATUS_ENUM.test(records) };
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}

async function main() {
  const verbose = process.argv.includes('--verbose');
  const explicit = arg('hosts');
  const urls = explicit
    ? explicit.split(',')
    : (() => {
        const limit = Number(arg('limit') ?? 45);
        const step = Math.max(1, Math.floor(instances.length / limit));
        return instances.filter((_, i) => i % step === 0).slice(0, limit).map((h) => h.url);
      })();

  console.log(`Reading two bundles from ${urls.length} of ${instances.length} directory hosts...\n`);
  const results = await Promise.all(urls.map(probe));

  const served = results.filter((r): r is HostResult => 'missing' in r);
  const skipped = results.length - served.length;
  const agreeing = served.filter(
    (r) => Object.values(r.missing).every((m) => m.length === 0) && r.hasDownloadLink && r.hasStatusEnum,
  );

  console.log(`served both bundles:  ${served.length} of ${results.length} (${skipped} not served)`);
  console.log(`agree on everything:  ${agreeing.length} of ${served.length}`);

  const disagreeing = served.filter((r) => !agreeing.includes(r));
  for (const r of disagreeing) {
    const gaps = Object.entries(r.missing)
      .filter(([, m]) => m.length > 0)
      .map(([bundle, m]) => `${bundle}: missing ${m.join(', ')}`);
    if (!r.hasDownloadLink) gaps.push(`no ${DOWNLOAD_PREFIX}`);
    if (!r.hasStatusEnum) gaps.push('status enum differs');
    console.log(`  ${r.host} — ${gaps.join('; ')}`);
  }
  if (verbose) for (const r of results) console.log(JSON.stringify(r));

  if (disagreeing.length > 0) {
    console.log(
      `\n${disagreeing.length} instance(s) disagree with what the two scrapers assume. ` +
        'Read the bundle before changing either of them.',
    );
  }
}

await main();
