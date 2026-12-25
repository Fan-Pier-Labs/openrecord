// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Searching the MyChart directory: the ranking, which list a search reads (the
 * checked-in one until a refresh, the refresh's after), and the sandbox entry,
 * which the npm package's search never returns and openrecord's own apps'
 * search lists while it is up.
 * Every list assertion reads `source`, because which list answered is silent
 * otherwise.
 */
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';

import { setTestTransport } from '../../http';
import {
  DEFAULT_DIRECTORY_SEARCH_LIMIT,
  MAX_DIRECTORY_SEARCH_LIMIT,
  SANDBOX_INSTANCE,
  SANDBOX_UNAVAILABLE_NOTE,
  clearDirectoryCache,
  clearSandboxAvailabilityCache,
  getMyChartSite,
  rankDirectoryMatches,
  refreshMyChartDirectory,
  searchMyChartDirectory,
  searchMyChartDirectoryWithSandbox,
  useRefreshedMyCharts,
} from '../searchDirectory';
import fixture from './fixtures/directory-response.json';

beforeEach(() => {
  clearDirectoryCache();
  clearSandboxAvailabilityCache();
});
afterEach(() => {
  setTestTransport(null);
  clearDirectoryCache();
  clearSandboxAvailabilityCache();
});

/** What every non-sandbox request gets: a search must not depend on any. */
const liveTransport = () => () => Promise.resolve(new Response(JSON.stringify(fixture), { status: 200 }));

describe('rankDirectoryMatches', () => {
  const instances = [
    { name: 'Mercy Health Partners', url: 'https://c.example.org/MyChart/', logoUrl: '', slgId: '3', aliases: [] },
    { name: 'Mercy', url: 'https://a.example.org/MyChart/', logoUrl: '', slgId: '1', aliases: [] },
    { name: 'Saint Mercy', url: 'https://d.example.org/MyChart/', logoUrl: '', slgId: '4', aliases: [] },
    { name: 'Northside Care', url: 'https://mercy-host.example.org/MyChart/', logoUrl: '', slgId: '5', aliases: [] },
    { name: 'Riverside Group', url: 'https://b.example.org/MyChart/', logoUrl: '', slgId: '2', aliases: ['Mercy Clinics'] },
  ];

  it('ranks exact, then prefix, then substring, then alias, then hostname', () => {
    // Directory order is alphabetical, which is to say arbitrary — a plain
    // filter would have put "Mercy Health Partners" above "Mercy" itself.
    expect(rankDirectoryMatches(instances, 'mercy').map((m) => m.slgId)).toEqual(['1', '3', '4', '2', '5']);
  });

  it('is case-insensitive and honours the limit', () => {
    expect(rankDirectoryMatches(instances, 'MERCY', 2).map((m) => m.slgId)).toEqual(['1', '3']);
  });

  it('returns nothing for a blank query rather than everything', () => {
    expect(rankDirectoryMatches(instances, '   ')).toEqual([]);
  });

  it('matches an extra hostname as a hostname', () => {
    const withExtra = [{ ...instances[4]!, extraHosts: ['portal.riverside.example'] }];
    expect(rankDirectoryMatches(withExtra, 'portal.riverside').map((m) => m.slgId)).toEqual(['2']);
  });

  it('carries the hostname a client keys an account on', () => {
    const [first] = rankDirectoryMatches(instances, 'mercy', 1);
    expect(first).toEqual({
      hostname: 'a.example.org',
      name: 'Mercy',
      logoUrl: '',
      loginUrl: 'https://a.example.org/MyChart/',
      slgId: '1',
      aliases: [],
    });
  });
});

describe('searchMyChartDirectory', () => {
  it('searches the checked-in list until a refresh, with no request, and says so', async () => {
    setTestTransport(() => Promise.reject(new Error('a search made a request')));
    const result = await searchMyChartDirectory('AACI');
    expect(result.source).toBe('bundled');
    expect(result.matches.map((m) => m.slgId)).toEqual(['432-112']);
    expect(result.count).toBe(1);
    expect(result.query).toBe('AACI');
    // …with the hand-kept entries merged in.
    expect((await searchMyChartDirectory('Bellin')).matches[0]?.hostname).toBe('mychart.emplifyhealth.org');
    expect((await searchMyChartDirectory('mynm.nm.org')).matches[0]?.name).toBe('Northwestern Medicine');
  });

  it('reruns the full refresh, then searches its result merged with the hand-kept entries', async () => {
    const requested: string[] = [];
    setTestTransport((url) => {
      requested.push(url);
      if (url.includes('/cached-api/help/organizations/')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              organizations: [
                { slgId: '9001', name: 'Springfield General', loginUrl: 'https://mychart.springfield.example/MyChart/' },
                { slgId: '306-2', name: 'Bellin', loginUrl: 'https://www.mybellin.example/MyChart/' },
              ],
            }),
            { status: 200 },
          ),
        );
      }
      if (url === 'https://mychart.springfield.example/MyChart/') {
        return Promise.resolve(new Response('<input name="__RequestVerificationToken">', { status: 200 }));
      }
      return Promise.resolve(new Response('gone', { status: 404 }));
    });

    const refreshed = await refreshMyChartDirectory();
    // The refresh checked each login URL, as the release's does…
    expect(requested).toContain('https://mychart.springfield.example/MyChart/');
    expect(refreshed.find((e) => e.slgId === '306-2')?.down).toBe(true);

    // …and searches now read its result, the hand-kept entries on top.
    const springfield = await searchMyChartDirectory('Springfield General');
    expect(springfield.source).toBe('refreshed');
    // When it ran, so a caller can tell a fresh list from an old one.
    expect(Date.now() - Date.parse(springfield.refreshedAt!)).toBeLessThan(60_000);
    expect(springfield.matches.some((m) => m.slgId === '9001')).toBe(true);
    expect((await searchMyChartDirectory('Bellin')).matches[0]?.hostname).toBe('mychart.emplifyhealth.org');
    expect((await searchMyChartDirectory('AACI')).matches).toEqual([]);
  });

  it('searches a saved refresh, until cleared back to the checked-in list', async () => {
    useRefreshedMyCharts(
      [{ name: 'Saved Health', url: 'https://saved.example/MyChart/', logoUrl: '', slgId: 's1', aliases: [] }],
      '2026-09-01T00:00:00.000Z',
    );
    const saved = await searchMyChartDirectory('Saved Health');
    expect(saved).toMatchObject({ source: 'refreshed', refreshedAt: '2026-09-01T00:00:00.000Z' });
    expect(saved.matches[0]?.slgId).toBe('s1');

    clearDirectoryCache();
    const bundled = await searchMyChartDirectory('Saved Health');
    expect(bundled.source).toBe('bundled');
    expect(bundled).not.toContainKey('refreshedAt');
  });

  it('never returns the fake-mychart sandbox, whatever is typed; its exact host finds it', async () => {
    let sandboxProbes = 0;
    setTestTransport((url) => {
      if (url.includes('fake-mychart')) sandboxProbes++;
      return Promise.resolve(
        url.includes('fake-mychart')
          ? new Response(null, { status: 308, headers: { Location: '/MyChart' } })
          : new Response(JSON.stringify(fixture), { status: 200 }),
      );
    });
    // Its name, its aliases, its town, part of its host, its whole host, its
    // URL: an app showing these results to people would offer them a fake.
    for (const query of [
      'springfield', 'Springfield General Hospital (test)', 'test', 'sandbox', 'fake', 'mychart',
      'fanpierlabs', 'fake-mychart', 'fake-mychart.fanpierlabs.com', 'https://fake-mychart.fanpierlabs.com/MyChart/',
    ]) {
      const result = await searchMyChartDirectory(query, { limit: MAX_DIRECTORY_SEARCH_LIMIT });
      expect(result.matches.some((m) => m.slgId === SANDBOX_INSTANCE.slgId || m.hostname === 'fake-mychart.fanpierlabs.com')).toBe(false);
    }
    // A search makes no request for it.
    expect(sandboxProbes).toBe(0);
    expect(await getMyChartSite('fake-mychart.fanpierlabs.com')).toMatchObject({ hostname: 'fake-mychart.fanpierlabs.com', name: SANDBOX_INSTANCE.name });
  });

  it('marks the sandbox unavailable when it is not serving, instead of hiding it', async () => {
    // The sandbox is a single deployment that gets torn down when it isn't
    // worth its bill. Dropping the entry would look like a bug; offering it
    // sends someone through the whole connect flow to a login that can't
    // succeed, which is how it was reported.
    setTestTransport((url) =>
      url.includes('fake-mychart')
        ? Promise.reject(new Error('getaddrinfo ENOTFOUND'))
        : Promise.resolve(new Response(JSON.stringify(fixture), { status: 200 })),
    );
    const sandbox = await getMyChartSite('fake-mychart.fanpierlabs.com');
    expect(sandbox?.unavailable).toBe(SANDBOX_UNAVAILABLE_NOTE);
    expect(sandbox?.unavailable).toContain('ryan@fanpierlabs.com');
  });

  it('leaves the sandbox connectable while it answers, and probes it once', async () => {
    let sandboxProbes = 0;
    setTestTransport((url) => {
      if (url.includes('fake-mychart')) sandboxProbes++;
      // What the live sandbox answers at its URL: a redirect under the mount.
      return Promise.resolve(
        url.includes('fake-mychart')
          ? new Response(null, { status: 308, headers: { Location: '/MyChart' } })
          : new Response(JSON.stringify(fixture), { status: 200 }),
      );
    });
    for (const host of ['fake-mychart.fanpierlabs.com', 'https://fake-mychart.fanpierlabs.com/MyChart/']) {
      expect((await getMyChartSite(host))?.unavailable).toBeUndefined();
    }
    // Cached — a client looking it up again must not probe each time.
    expect(sandboxProbes).toBe(1);
  });

  it('treats a parked domain or a redirect elsewhere as down, not as serving', async () => {
    for (const parked of [
      () => new Response('<html>This domain is for sale</html>', { status: 200 }),
      () => new Response(null, { status: 302, headers: { Location: 'https://parking.example.com/' } }),
    ]) {
      clearSandboxAvailabilityCache();
      setTestTransport((url) =>
        Promise.resolve(url.includes('fake-mychart') ? parked() : new Response(JSON.stringify(fixture), { status: 200 })),
      );
      expect((await getMyChartSite('fake-mychart.fanpierlabs.com'))?.unavailable).toBe(SANDBOX_UNAVAILABLE_NOTE);
    }
  });

  it('renders the sandbox logo without Buffer, so it works in every client', () => {
    // This module loads in React Native and in a browser. A base64 data URI
    // built with `Buffer.from` — which is what the extension's copy did —
    // throws on both.
    expect(SANDBOX_INSTANCE.logoUrl.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
    expect(decodeURIComponent(SANDBOX_INSTANCE.logoUrl.split(',')[1]!)).toContain('<svg');
  });

  it('refuses a blank query rather than returning the whole directory', async () => {
    setTestTransport(liveTransport());
    await expect(searchMyChartDirectory('  ')).rejects.toThrow(/Pass a query/);
  });

  it('clamps the limit to the range it documents', async () => {
    setTestTransport(liveTransport());
    expect((await searchMyChartDirectory('mychart', { limit: 1 })).matches).toHaveLength(1);
    expect(
      (await searchMyChartDirectory('a', { limit: MAX_DIRECTORY_SEARCH_LIMIT + 500 })).matches.length,
    ).toBeLessThanOrEqual(MAX_DIRECTORY_SEARCH_LIMIT);
    // An omitted limit is the documented default, not "everything".
    expect((await searchMyChartDirectory('a')).matches.length).toBeLessThanOrEqual(
      DEFAULT_DIRECTORY_SEARCH_LIMIT,
    );
  });
});

describe('searchMyChartDirectoryWithSandbox', () => {
  /** The sandbox answering as the live one does (`up`), or gone; counts its probes. */
  function sandbox(up: boolean) {
    const probes = { count: 0 };
    setTestTransport((url) => {
      if (!url.includes('fake-mychart')) return Promise.resolve(new Response(JSON.stringify(fixture), { status: 200 }));
      probes.count++;
      return up
        ? Promise.resolve(new Response(null, { status: 308, headers: { Location: '/MyChart' } }))
        : Promise.reject(new Error('getaddrinfo ENOTFOUND'));
    });
    return probes;
  }
  const isSandbox = (m: { slgId: string }) => m.slgId === SANDBOX_INSTANCE.slgId;

  it('lists the sandbox, first, for the loose ways someone asks for it, while it is up', async () => {
    sandbox(true);
    for (const query of [
      'fake mychart', 'Fake MyChart', 'fakemychart', 'fake-mychart', 'fake', 'test mychart', 'demo',
      'test', 'sandbox', 'springfield', 'fake-mychart.fanpierlabs.com',
    ]) {
      const [first] = (await searchMyChartDirectoryWithSandbox(query)).matches;
      expect(first && isSandbox(first)).toBe(true);
    }
  });

  it('leaves the sandbox out while it is down, and still fills the limit with real ones', async () => {
    sandbox(false);
    expect((await searchMyChartDirectoryWithSandbox('fake mychart')).matches).toEqual([]);
    const real = await searchMyChartDirectory('mychart', { limit: 3 });
    const withSandbox = await searchMyChartDirectoryWithSandbox('mychart', { limit: 3 });
    expect(withSandbox.matches).toEqual(real.matches);
    expect(withSandbox.count).toBe(3);
  });

  it('otherwise answers as the plain search does, and probes only when the query turns the sandbox up', async () => {
    const probes = sandbox(true);
    expect(await searchMyChartDirectoryWithSandbox('AACI')).toEqual(await searchMyChartDirectory('AACI'));
    expect(probes.count).toBe(0);
    await searchMyChartDirectoryWithSandbox('fake mychart');
    expect(probes.count).toBe(1);
  });

  it('refuses a blank query', async () => {
    await expect(searchMyChartDirectoryWithSandbox('  ')).rejects.toThrow(/Pass a query/);
  });
});

describe('getMyChartSite', () => {
  it('finds a host in the checked-in list, with no request', async () => {
    setTestTransport(() => Promise.reject(new Error('an exact lookup made a request')));
    const site = await getMyChartSite('mychart.luriechildrens.org');
    expect(site).toMatchObject({
      slgId: '159',
      hostname: 'mychart.luriechildrens.org',
      loginUrl: 'https://mychart.luriechildrens.org/mychart/',
    });
  });

  it('returns null for a host the directory does not list', async () => {
    setTestTransport(() => Promise.reject(new Error('an exact lookup made a request')));
    expect(await getMyChartSite('mychart.not-a-health-system.example')).toBeNull();
  });

  it('is exact: a host that is only a prefix of a listed one is not a match', async () => {
    // The whole point over a search — "ochin.org" must not resolve to
    // "mychart.ochin.org" and get credentials sent to it.
    setTestTransport(() => Promise.reject(new Error('an exact lookup made a request')));
    expect(await getMyChartSite('luriechildrens.org')).toBeNull();
    expect(await getMyChartSite('mychart.luriechildrens.org.attacker.example')).toBeNull();
  });

  it('cannot be pushed out of range the way a limited search can', async () => {
    // `searchMyChartDirectory(host, { limit: 10 })` + find-the-exact-hostname
    // is the shape this replaces: it fails silently once ten entries outrank
    // the host under its own name, and reads as "not listed" when it does.
    useRefreshedMyCharts(
      [
        ...Array.from({ length: 30 }, (_, i) => ({
          name: `crowded.example Health ${i}`,
          url: `https://other-${i}.example/MyChart/`,
          logoUrl: '',
          slgId: `c${i}`,
          aliases: [],
        })),
        { name: 'Wanted Health', url: 'https://crowded.example/MyChart/', logoUrl: '', slgId: 'wanted', aliases: [] },
      ],
      '2026-09-01T00:00:00.000Z',
    );

    const search = await searchMyChartDirectory('crowded.example', { limit: 10 });
    expect(search.matches.find((m) => m.hostname === 'crowded.example')).toBeUndefined();
    expect((await getMyChartSite('crowded.example'))?.slgId).toBe('wanted');
  });

  it('reads the same list a search reads, so the two agree on which hosts exist', async () => {
    useRefreshedMyCharts(
      [{ name: 'Saved Health', url: 'https://saved.example/MyChart/', logoUrl: '', slgId: 's1', aliases: [] }],
      '2026-09-01T00:00:00.000Z',
    );
    expect((await getMyChartSite('saved.example'))?.slgId).toBe('s1');
    // The refreshed list replaced the checked-in one for both.
    expect(await getMyChartSite('mychart.luriechildrens.org')).toBeNull();

    clearDirectoryCache();
    expect(await getMyChartSite('saved.example')).toBeNull();
    expect((await getMyChartSite('mychart.luriechildrens.org'))?.slgId).toBe('159');
  });

  it('accepts a login URL, a port, a trailing dot and any casing', async () => {
    setTestTransport(() => Promise.reject(new Error('an exact lookup made a request')));
    for (const given of [
      'MyChart.LurieChildrens.org',
      'https://mychart.luriechildrens.org/mychart/',
      'mychart.luriechildrens.org:443',
      'mychart.luriechildrens.org.',
      // Userinfo names the host after the `@`; comparing the whole authority
      // would make this a miss and refuse a legitimate login.
      'https://someone@mychart.luriechildrens.org/mychart/',
    ]) {
      expect((await getMyChartSite(given))?.slgId).toBe('159');
    }
  });

  it('returns a multi-tenant host\'s own portal, not whichever mount is listed first', async () => {
    setTestTransport(() => Promise.reject(new Error('an exact lookup made a request')));
    // mychart.fairview.org carries five mounts: the root one plus four
    // affiliates (`/BFP/`, `/UMP/`, …).
    const site = await getMyChartSite('mychart.fairview.org');
    expect(site?.loginUrl).toBe('https://mychart.fairview.org/MyChart/');

    // And a host carrying hundreds of equally deep tenant mounts (OCHIN hosts
    // 245) resolves to the one the list carries first, not to no answer and
    // not to a different one per call.
    expect((await getMyChartSite('mychart.ochin.org'))?.slgId).toBe('432');
  });

  it('finds the sandbox, and marks it unavailable when it is not serving', async () => {
    setTestTransport(() => Promise.reject(new Error('getaddrinfo ENOTFOUND')));
    const down = await getMyChartSite('fake-mychart.fanpierlabs.com');
    expect(down?.unavailable).toBe(SANDBOX_UNAVAILABLE_NOTE);

    clearSandboxAvailabilityCache();
    setTestTransport(() => Promise.resolve(new Response(null, { status: 308, headers: { Location: '/MyChart' } })));
    expect((await getMyChartSite('fake-mychart.fanpierlabs.com'))?.unavailable).toBeUndefined();
  });

  it('does not probe the sandbox for any other host', async () => {
    let sandboxProbes = 0;
    setTestTransport((url) => {
      if (url.includes('fake-mychart')) sandboxProbes++;
      return Promise.resolve(new Response('', { status: 200 }));
    });
    await getMyChartSite('mychart.luriechildrens.org');
    await getMyChartSite('nobody.example');
    expect(sandboxProbes).toBe(0);
  });

  it('refuses a blank hostname rather than returning an arbitrary entry', async () => {
    await expect(getMyChartSite('   ')).rejects.toThrow(/Pass a hostname/);
    await expect(getMyChartSite('https://')).rejects.toThrow(/Pass a hostname/);
  });
});
