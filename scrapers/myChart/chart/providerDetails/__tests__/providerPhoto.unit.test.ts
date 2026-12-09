// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect, mock } from 'bun:test'
import { fetchProviderPhoto, PHOTO_MAX_BYTES } from '../providerPhoto'
import { MyChartRequest } from '../../../core/myChartRequest'
import { SessionExpiredError } from '../../../core/makeAuthenticatedRequest'

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff, 0xd9])

function mockRequest(reply: () => Response | Promise<Response>) {
  const req = new MyChartRequest('mychart.example.com')
  req.firstPathPart = 'MyChart'
  const urls: string[] = []
  req.transport = mock(async (url: string) => {
    urls.push(url)
    return reply()
  })
  return { req, urls }
}

describe('fetchProviderPhoto', () => {
  it('fetches a portal path from the instance and returns it as a file', async () => {
    const { req, urls } = mockRequest(() => new Response(JPEG, { headers: { 'content-type': 'image/jpeg' } }))
    const file = await fetchProviderPhoto(req, '/MyChart/Content/Photos/julius-hibbert.jpg')
    expect(urls).toEqual(['https://mychart.example.com/MyChart/Content/Photos/julius-hibbert.jpg'])
    expect(file).toEqual({ fileName: 'julius-hibbert.jpg', mimeType: 'image/jpeg', bytes: JPEG })
  })

  it('accepts an absolute URL on the instance itself', async () => {
    const { req, urls } = mockRequest(() => new Response(JPEG, { headers: { 'content-type': 'image/png' } }))
    const file = await fetchProviderPhoto(req, 'https://mychart.example.com/MyChart/photo?id=1')
    expect(urls).toEqual(['https://mychart.example.com/MyChart/photo?id=1'])
    expect(file.mimeType).toBe('image/png')
  })

  // The URL comes from the caller; anywhere else would receive the session's cookies.
  it('refuses a URL on another host without making a request', async () => {
    const { req, urls } = mockRequest(() => new Response(JPEG))
    await expect(fetchProviderPhoto(req, 'https://evil.example.net/x.jpg')).rejects.toThrow(/path on this MyChart instance/)
    await expect(fetchProviderPhoto(req, '//evil.example.net/x.jpg')).rejects.toThrow(/path on this MyChart instance/)
    await expect(fetchProviderPhoto(req, 'http://mychart.example.com/x.jpg')).rejects.toThrow(/path on this MyChart instance/)
    expect(urls).toEqual([])
  })

  it('refuses an answer that is not an image', async () => {
    const { req } = mockRequest(() => new Response('<html>Sign in</html>', { headers: { 'content-type': 'text/html; charset=utf-8' } }))
    await expect(fetchProviderPhoto(req, '/MyChart/Content/Photos/x.jpg')).rejects.toThrow(/not an image/)
  })

  it('refuses an error status even when it claims to be an image', async () => {
    const { req } = mockRequest(() => new Response(JPEG, { status: 404, headers: { 'content-type': 'image/jpeg' } }))
    await expect(fetchProviderPhoto(req, '/MyChart/Content/Photos/x.jpg')).rejects.toThrow(/HTTP 404/)
  })

  it('refuses an empty or oversized image', async () => {
    const empty = mockRequest(() => new Response(new Uint8Array(), { headers: { 'content-type': 'image/jpeg' } }))
    await expect(fetchProviderPhoto(empty.req, '/MyChart/x.jpg')).rejects.toThrow(/0 bytes/)
    const big = mockRequest(() => new Response(new Uint8Array(PHOTO_MAX_BYTES + 1), { headers: { 'content-type': 'image/jpeg' } }))
    await expect(fetchProviderPhoto(big.req, '/MyChart/x.jpg')).rejects.toThrow(/not a headshot/)
  })

  it('names the file from the content type when the path has no name', async () => {
    const { req } = mockRequest(() => new Response(JPEG, { headers: { 'content-type': 'image/png' } }))
    expect((await fetchProviderPhoto(req, '/MyChart/photos/')).fileName).toBe('provider-photo.png')
  })

  it('names the file from the content type when the path has no extension', async () => {
    const { req } = mockRequest(() => new Response(JPEG, { headers: { 'content-type': 'image/jpeg' } }))
    const file = await fetchProviderPhoto(req, 'https://mychart.example.com/mychart/Image/LoadPublicWithToken?fileId=abc')
    expect(file.fileName).toBe('provider-photo.jpeg')
  })

  it('passes an expired session through', async () => {
    const { req } = mockRequest(() => {
      throw new SessionExpiredError()
    })
    await expect(fetchProviderPhoto(req, '/MyChart/x.jpg')).rejects.toBeInstanceOf(SessionExpiredError)
  })
})
