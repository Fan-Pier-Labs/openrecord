// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * The extension's monthly directory refresh: a saved run is searched at once, a
 * fresh one is not redone, and a stale or missing one is rerun and saved.
 * Getting this wrong is silent — a list that never refreshes, or a crawl on
 * every launch — so it is pinned here with a stub network.
 */
import { afterEach, describe, expect, it, setSystemTime } from 'bun:test';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import { setTestTransport } from '../../../../scrapers/http';
import { bundledDirectoryFingerprint } from '../../../../scrapers/list-all-mycharts/directory';
import { clearDirectoryCache, searchMyChartDirectory } from '../../../../scrapers/list-all-mycharts/searchDirectory';
import { startDirectoryRefresh } from '../directory-refresh';

const LOGIN_PAGE = '<input name="__RequestVerificationToken">';

function tempCache(saved?: { refreshedAt: string; name: string; bundled?: string }): string {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'directory-refresh-')), 'mychart-instances.json');
  if (saved) {
    const instances = [{ name: saved.name, url: 'https://saved.example/MyChart/', logoUrl: '', slgId: 's1', aliases: [] }];
    const bundled = saved.bundled ?? bundledDirectoryFingerprint();
    fs.writeFileSync(file, JSON.stringify({ bundled, refreshedAt: saved.refreshedAt, instances }));
  }
  return file;
}

/** Epic's directory with one organization, whose portal serves a login page. */
function serveDirectory(requests: string[]): void {
  setTestTransport((url) => {
    requests.push(url);
    if (url.includes('/cached-api/help/organizations/')) {
      const organizations = [{ slgId: 'r1', name: 'Refreshed Health', loginUrl: 'https://refreshed.example/MyChart/' }];
      return Promise.resolve(new Response(JSON.stringify({ organizations }), { status: 200 }));
    }
    return Promise.resolve(new Response(LOGIN_PAGE, { status: 200 }));
  });
}

const tick = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

async function until(condition: () => boolean): Promise<void> {
  for (let i = 0; i < 200 && !condition(); i++) await tick(10);
  expect(condition()).toBe(true);
}

const realSetInterval = globalThis.setInterval;

/** Stub `setInterval` to hand back the daily check instead of scheduling it. */
function captureDailyCheck(): { run: () => void; everyMs: number } {
  const captured = { run: () => {}, everyMs: 0 };
  globalThis.setInterval = ((callback: () => void, ms: number) => {
    captured.run = callback;
    captured.everyMs = ms;
    return { unref: () => {} };
  }) as unknown as typeof setInterval;
  return captured;
}

afterEach(() => {
  setTestTransport(null);
  clearDirectoryCache();
  globalThis.setInterval = realSetInterval;
  setSystemTime();
});

describe('startDirectoryRefresh', () => {
  it('searches a fresh saved run at once, and does not redo it', async () => {
    const requests: string[] = [];
    serveDirectory(requests);
    const savedAt = new Date().toISOString();
    startDirectoryRefresh(tempCache({ refreshedAt: savedAt, name: 'Saved Health' }));

    const result = await searchMyChartDirectory('Saved Health');
    expect(result).toMatchObject({ source: 'refreshed', refreshedAt: savedAt });
    expect(result.matches[0]?.slgId).toBe('s1');
    await tick(50);
    expect(requests).toEqual([]);
  });

  it('leaves a run that is weeks but not a month old alone', async () => {
    const requests: string[] = [];
    serveDirectory(requests);
    startDirectoryRefresh(tempCache({ refreshedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), name: 'Saved Health' }));
    await tick(50);
    expect(requests).toEqual([]);
  });

  it('reruns a stale saved run in the background, then searches and saves the new one', async () => {
    const requests: string[] = [];
    serveDirectory(requests);
    const cache = tempCache({ refreshedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString(), name: 'Saved Health' });
    startDirectoryRefresh(cache);

    // The stale run is searched while the new one is under way…
    expect((await searchMyChartDirectory('Saved Health')).matches[0]?.slgId).toBe('s1');
    // …then the new run replaces it: the same refresh as a release, login check and all.
    await until(() => fs.readFileSync(cache, 'utf8').includes('Refreshed Health'));
    expect(requests).toContain('https://refreshed.example/MyChart/');
    expect((await searchMyChartDirectory('Refreshed Health')).matches[0]?.slgId).toBe('r1');
  });

  it('ignores a run saved beside an older release, however recent, and refreshes', async () => {
    // Updating the extension ships a newer list than any run saved before the
    // update; that run must not win over it.
    const requests: string[] = [];
    serveDirectory(requests);
    const cache = tempCache({ refreshedAt: new Date().toISOString(), name: 'Saved Health', bundled: 'an-older-release' });
    startDirectoryRefresh(cache);

    expect((await searchMyChartDirectory('Saved Health')).source).toBe('bundled');
    await until(() => fs.readFileSync(cache, 'utf8').includes('Refreshed Health'));
    expect(JSON.parse(fs.readFileSync(cache, 'utf8')).bundled).toBe(bundledDirectoryFingerprint());
  });

  it('runs a refresh when nothing has been saved yet', async () => {
    const requests: string[] = [];
    serveDirectory(requests);
    const cache = tempCache();
    startDirectoryRefresh(cache);
    await until(() => fs.existsSync(cache));
    expect((await searchMyChartDirectory('Refreshed Health')).source).toBe('refreshed');
  });

  it('refreshes a run that was fresh at startup once a daily check finds it over a month old', async () => {
    const requests: string[] = [];
    serveDirectory(requests);
    const daily = captureDailyCheck();
    const cache = tempCache({ refreshedAt: new Date().toISOString(), name: 'Saved Health' });
    startDirectoryRefresh(cache);
    await tick(50);
    expect(requests).toEqual([]);
    // Daily, not monthly: setTimeout cannot hold a month, and overflows to firing at once.
    expect(daily.everyMs).toBe(24 * 60 * 60 * 1000);

    setSystemTime(new Date(Date.now() + 31 * 24 * 60 * 60 * 1000));
    daily.run();
    await until(() => fs.readFileSync(cache, 'utf8').includes('Refreshed Health'));
  });

  it('keeps searching the saved run when a refresh fails, and the next daily check tries again', async () => {
    const requests: string[] = [];
    let epicUp = false;
    setTestTransport((url) => {
      requests.push(url);
      if (!epicUp) return Promise.resolve(new Response('', { status: 503 }));
      if (url.includes('/cached-api/help/organizations/')) {
        const organizations = [{ slgId: 'r1', name: 'Refreshed Health', loginUrl: 'https://refreshed.example/MyChart/' }];
        return Promise.resolve(new Response(JSON.stringify({ organizations }), { status: 200 }));
      }
      return Promise.resolve(new Response(LOGIN_PAGE, { status: 200 }));
    });
    const daily = captureDailyCheck();
    const cache = tempCache({ refreshedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString(), name: 'Saved Health' });
    const saved = fs.readFileSync(cache, 'utf8');
    startDirectoryRefresh(cache);

    await until(() => requests.length > 0);
    await tick(50);
    expect(fs.readFileSync(cache, 'utf8')).toBe(saved);
    expect((await searchMyChartDirectory('Saved Health')).matches[0]?.slgId).toBe('s1');

    epicUp = true;
    daily.run();
    await until(() => fs.readFileSync(cache, 'utf8').includes('Refreshed Health'));
  });
});
