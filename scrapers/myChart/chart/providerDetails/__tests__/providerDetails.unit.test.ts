// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect, mock } from 'bun:test'
import { fetchProviderDetailsRaw, getProviderDetails, providerDetailsProcessor } from '../providerDetails'
import { MyChartRequest } from '../../../core/myChartRequest'
import { MyChartResponseError, type RawResponse } from '../../../core/rawResponse'

type Reply = { body: string; status?: number }
type Sent = { path: string; method: string; headers: Record<string, string>; body: unknown }

function mockRequest(replies: Reply[]) {
  const req = new MyChartRequest('mychart.example.com')
  req.firstPathPart = 'MyChart'
  const sent: Sent[] = []
  let i = 0
  req.transport = mock(async (url: string, init?: RequestInit) => {
    sent.push({ path: new URL(url).pathname, method: init?.method ?? 'GET', headers: (init?.headers ?? {}) as Record<string, string>, body: init?.body })
    const reply = replies[i++]
    if (!reply) throw new Error(`unexpected request ${i}: ${url}`)
    return new Response(reply.body, { status: reply.status ?? 200, headers: { 'content-type': 'application/json' } })
  })
  return { req, sent }
}

const TOKEN_PAGE = '<input name="__RequestVerificationToken" value="tok" />'

/** The fields this processor reads, as the real endpoint names them. */
const BIO = {
  name: 'Julius Hibbert, MD',
  nameLastFirst: 'Hibbert, Julius, MD',
  photoUrl: '/MyChart/Content/Photos/julius-hibbert.jpg',
  bioSlug: 'julius-hibbert',
  gender: 'Male',
  credentials: 'MD',
  specialties: ['Internal Medicine'],
  locations: [
    {
      id: 'LOC-1',
      name: 'Springfield General Internal Medicine',
      address: ['742 Evergreen Terrace', 'Springfield, IL 62701'],
      coordinates: { latitude: 39.78, longitude: -89.65 },
      phoneNumber: '555-555-0110',
      isInNetwork: true,
    },
  ],
  aboutMe: '',
  npi: '1000000004',
  licenses: [{ state: 'Illinois', licenseNumber: '036-118220' }],
  isInternal: true,
}

function envelope(body: unknown): RawResponse {
  return {
    requests: [
      { path: '/Clinical/CareTeam', method: 'GET', status: 200, contentType: 'text/html', body: '', purpose: 'token' },
      { path: '/api/Providers/GetProviderBioPrivate', method: 'POST', requestBody: { id: 'PROV-1' }, status: 200, contentType: 'json', body },
    ],
  }
}

describe('fetchProviderDetailsRaw', () => {
  it('posts the provider id to the bio endpoint with the care team page token', async () => {
    const { req, sent } = mockRequest([{ body: TOKEN_PAGE }, { body: JSON.stringify(BIO) }])
    const raw = await fetchProviderDetailsRaw(req, 'PROV-1')
    expect(sent.map((s) => `${s.method} ${s.path}`)).toEqual(['GET /MyChart/Clinical/CareTeam', 'POST /MyChart/api/Providers/GetProviderBioPrivate'])
    expect(sent[1]!.headers.__RequestVerificationToken).toBe('tok')
    expect(JSON.parse(String(sent[1]!.body))).toEqual({ id: 'PROV-1' })
    expect(raw.requests).toHaveLength(2)
  })

  // An unknown or foreign id is MyChart's 500 {"Message":"An error has occurred."}.
  // The bio is the payload, so that is an error — never a provider with no fields.
  it('throws on an unknown id rather than returning an empty provider', async () => {
    const { req } = mockRequest([{ body: TOKEN_PAGE }, { body: JSON.stringify({ Message: 'An error has occurred.' }), status: 500 }])
    await expect(getProviderDetails(req, 'nope')).rejects.toBeInstanceOf(MyChartResponseError)
  })
})

describe('providerDetailsProcessor', () => {
  it('keeps the profile fields under MyChart\'s names and drops portal plumbing', () => {
    const standard = providerDetailsProcessor.standard(envelope(BIO))
    expect(standard).toEqual({
      name: 'Julius Hibbert, MD',
      nameLastFirst: 'Hibbert, Julius, MD',
      credentials: 'MD',
      gender: 'Male',
      specialties: ['Internal Medicine'],
      npi: '1000000004',
      isInternal: true,
      locations: [
        { name: 'Springfield General Internal Medicine', address: ['742 Evergreen Terrace', 'Springfield, IL 62701'], phoneNumber: '555-555-0110', isInNetwork: true },
      ],
      licenses: [{ state: 'Illinois', licenseNumber: '036-118220' }],
      photoUrl: '/MyChart/Content/Photos/julius-hibbert.jpg',
      aboutMe: '',
    })
  })

  it('reads a sparse bio as nulls and empty lists, not as a crash', () => {
    expect(providerDetailsProcessor.standard(envelope({ name: 'Springfield Health Plan', npi: '' }))).toEqual({
      name: 'Springfield Health Plan',
      nameLastFirst: null,
      credentials: null,
      gender: null,
      specialties: [],
      npi: '',
      isInternal: null,
      locations: [],
      licenses: [],
      photoUrl: null,
      aboutMe: null,
    })
  })

  it('projects concise to who, what, the NPI and where to reach them', () => {
    const standard = providerDetailsProcessor.standard(envelope(BIO))
    expect(providerDetailsProcessor.concise(standard)).toEqual({
      name: 'Julius Hibbert, MD',
      credentials: 'MD',
      specialties: ['Internal Medicine'],
      npi: '1000000004',
      locations: [{ name: 'Springfield General Internal Medicine', address: ['742 Evergreen Terrace', 'Springfield, IL 62701'], phoneNumber: '555-555-0110' }],
    })
  })
})
