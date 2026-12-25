// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { conformToShape } from '@/lib/shape';
import * as shapes from '@/data/realShapes';
import { careTeamPage } from '@/lib/html';
import { NextResponse } from 'next/server';
import { aspNetFailure, html, json } from './respond';
import { prefix, type ExactRoutes, type PatternRoute } from './types';

export const careTeamGet: ExactRoutes = {
  'clinical/careteam': () => html(careTeamPage()),

  // The Care Team activity's two data endpoints are POST-only on real
  // instances: a GET answers 500 whatever query string it carries.
  'clinical/careteam/load': ({ request, path }) => aspNetFailure(request, 'fivehundred', path),
  'clinical/careteam/loadexternal': ({ request, path }) => aspNetFailure(request, 'fivehundred', path),
};

// A legacy MVC activity, so PascalCase and no /api prefix. Every parameter the
// page's JS sends is optional; a bare POST returns the full list.
export const careTeamPost: ExactRoutes = {
  'clinical/careteam/load': ({ ds }) => json(conformToShape(shapes.careTeamLoad, ds.careTeam)),
  'clinical/careteam/loadexternal': ({ ds }) => json(conformToShape(shapes.careTeamLoad, ds.careTeamExternal)),

  // The React provider-details page's data call, reached from a care team row's
  // "provider details" link with the row's own `ID`. On the one instance
  // captured, any id it cannot resolve — another record's token, the
  // `NationalProviderID` token, an empty string, bare digits — is a 500 with
  // the ASP.NET Web API `{"Message":"An error has occurred."}` body, never an
  // empty bio. A GET is 405 there; the shared guard handles the missing token.
  'api/providers/getproviderbioprivate': async ({ request, ds }) => {
    let id: unknown;
    try {
      id = (await request.json()).id;
    } catch { /* no body: treated like an unknown id */ }
    const bio = typeof id === 'string' ? ds.providerBios[id] : undefined;
    if (!bio) return json({ Message: 'An error has occurred.' }, 500);
    return json(conformToShape(shapes.getProviderBioPrivate, bio));
  },
};

// A 48×48 placeholder headshot. The path is the fake's own `photoUrl`: every
// bio captured live had `photoUrl: ""`, so where a real instance serves
// photos is unobserved, and only the fake's providers have one here.
const PLACEHOLDER_HEADSHOT = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9PjsBCgsLDg0OHBAQHDsoIig7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O//AABEIADAAMAMBEQACEQEDEQH/xAGiAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgsQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+gEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoLEQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2gAMAwEAAhEDEQA/APUq0ICgAoAKACgAoAKAIL26Sys5blxkRrnHqew/E4ppXdhN2ODvb+4v5jLcSFuSVXPyr7Adq6EktjJu4y3uZ7SUS28rRuO6nr7H1HtTaT3A7nSdQGpWCzkBXBKuozgMP8g/jXPJWdjVO6LtSMKAM7xArPodyFUscKcAZ4DAmqh8RMtjha6DIKAOw8Jqy6S5ZSA0xKkjqMAf0NY1NzSOxt1mWFACMquhR1DKwwQRkEUAc1e+EnMxaymQRsSdkmfl9gec9/8A69aqp3M3HsR2/hG4Mo+03Eax9/LySfbkDH1puougcp08EEVtCsMKBI0GFUdqxbuWPoGFAHKeJNTuE1P7Pb3EsSxIAwRtuWPOeOvGK2hFWuzOT1Mn+07/AP5/rn/v63+NXyrsTdh/ad//AM/1z/39b/GjlXYLsvaLq10uqwLPczSRyNsKs5brwOvviplFWGm7nZ1gajZZEhieWQ4RFLMcdAOtAHnU8zXFxJM4AaRyxA6ZJzXUtDEjoEFABQB6Hp90L2whuARl0BbAIAboRz75rmas7Gyd0f/Z', 'base64');

export const careTeamGetPatterns: readonly PatternRoute[] = [
  prefix('content/photos/', ({ lower, ds }) => {
    const slug = lower.slice('content/photos/'.length).replace(/\.jpg$/, '');
    const known = Object.values(ds.providerBios).some((bio) => bio.bioSlug === slug);
    if (!known) return new NextResponse('Not Found', { status: 404, headers: { 'Content-Type': 'text/plain' } });
    return new NextResponse(new Uint8Array(PLACEHOLDER_HEADSHOT), { headers: { 'Content-Type': 'image/jpeg' } });
  }),
];
