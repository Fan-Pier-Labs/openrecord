// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { NextResponse } from 'next/server';
import { conformToShape } from '@/lib/shape';
import * as shapes from '@/data/realShapes';
import { profilePage, settingsPage } from '@/lib/html';
import { html, json } from './respond';
import { activeProfile, currentUser } from './records';
import { prefix, type ExactRoutes, type PatternRoute } from './types';

export const profileGet: ExactRoutes = {
  'personalinformation': ({ request }) => {
    const profile = activeProfile(request);
    if (!profile) return new NextResponse('Session is missing username', { status: 500 });
    return html(profilePage(profile));
  },
  'settings': ({ request }) => {
    const user = currentUser(request);
    return html(settingsPage(user?.totpEnabled ?? false, user?.passkeys ?? []));
  },
};

export const profilePostPatterns: readonly PatternRoute[] = [
  prefix('personalinformation/getcontactinformation', ({ ds }) =>
    json(conformToShape(shapes.getContactInformation, ds.contactInfo))),
];
