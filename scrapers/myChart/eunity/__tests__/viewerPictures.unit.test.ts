// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { afterEach, describe, expect, it } from 'bun:test'
import * as tough from 'tough-cookie'
import jpegJs from 'jpeg-js'
import { setTestTransport } from '../../../http'
import { parseWadoUrls } from '../imagingViewer'
import { downloadViewerPictures, VIEWER_PICTURE_MAX_BYTES, type DirectDownloadResult } from '../imagingDirectDownload'
import { studyImageToBitmap } from '../../clo-image-parser/studyImageToBitmap'

const VIEWER = 'https://eunity.example.org/e/viewer?arg=x'

/** A grayscale JPEG of `w`×`h` filled with `value`. */
function jpeg(w: number, h: number, value: number): Buffer {
  const data = Buffer.alloc(w * h * 4, value)
  for (let i = 3; i < data.length; i += 4) data[i] = 255
  return Buffer.from(jpegJs.encode({ data, width: w, height: h }, 90).data)
}

describe('parseWadoUrls', () => {
  it('reads every series picture, resolved against the viewer page, in page order', () => {
    const html = `
      <img class="logo" src="images/logo.png">
      <img src="wado/?requestType=XERO&amp;studyUID=1.2&amp;seriesUID=S1&amp;objectUID=O1" alt="">
      <div><img alt="x" src="wado/?requestType=XERO&studyUID=1.2&seriesUID=S2&objectUID=O2"></div>`
    expect(parseWadoUrls(html, VIEWER)).toEqual([
      'https://eunity.example.org/e/wado/?requestType=XERO&studyUID=1.2&seriesUID=S1&objectUID=O1',
      'https://eunity.example.org/e/wado/?requestType=XERO&studyUID=1.2&seriesUID=S2&objectUID=O2',
    ])
  })

  it('skips a URL missing its series or object, and repeats of one object', () => {
    const html = `
      <img src="wado/?requestType=XERO&studyUID=1&objectUID=O1">
      <img src="wado/?requestType=XERO&studyUID=1&seriesUID=S1">
      <img src="wado/?requestType=XERO&studyUID=1&seriesUID=S1&objectUID=O3">
      <img src="wado/?requestType=XERO&studyUID=1&seriesUID=S1&objectUID=O3&rows=200">`
    expect(parseWadoUrls(html, VIEWER).map((u) => new URL(u).searchParams.get('objectUID'))).toEqual(['O3'])
  })

  it('finds nothing on a page without viewer pictures', () => {
    expect(parseWadoUrls('<html><body>Loading…</body></html>', VIEWER)).toEqual([])
  })
})

describe('downloadViewerPictures', () => {
  afterEach(() => setTestTransport(null))

  function result(): DirectDownloadResult {
    return { studyName: 'Chest XR', images: [], errors: [] }
  }

  const page = [1, 2, 3, 4]
    .map((n) => `<img src="wado/?requestType=XERO&amp;studyUID=1&amp;seriesUID=S${n}&amp;objectUID=O${n}">`)
    .join('')

  it('keeps each JPEG the viewer serves, with the viewer as referer and its cookies', async () => {
    const jar = new tough.CookieJar()
    await jar.setCookie('JSESSIONID=abc; Path=/', 'https://eunity.example.org/e/viewer')
    const seen: Array<{ url: string; headers: Record<string, string> }> = []
    const big = Buffer.alloc(VIEWER_PICTURE_MAX_BYTES + 1, 0xff)
    setTestTransport(async (url, init) => {
      seen.push({ url, headers: init.headers as Record<string, string> })
      const object = new URL(url).searchParams.get('objectUID')
      if (object === 'O1') return new Response(new Uint8Array(jpeg(8, 8, 128)))
      if (object === 'O2') return new Response('<html>error</html>', { status: 500 })
      if (object === 'O3') return new Response('<html>not a picture</html>')
      return new Response(big)
    })

    const r = result()
    const added = await downloadViewerPictures({ viewerUrl: VIEWER, viewerBody: page, cookieJar: jar }, r, { outputDir: '', skipFileWrite: true })

    expect(added).toBe(1)
    expect(r.images).toHaveLength(1)
    expect(r.images[0]).toMatchObject({ seriesUID: 'S1', instanceUID: 'O1', format: 'JPEG', filePath: '' })
    expect(r.errors).toEqual([
      'Viewer picture 2 answered HTTP 500',
      'Viewer picture 3 was not a JPEG (26 bytes)',
      `Viewer picture 4 was not a JPEG (${VIEWER_PICTURE_MAX_BYTES + 1} bytes)`,
    ])
    expect(seen[0]!.headers.Referer).toBe(VIEWER)
    expect(seen[0]!.headers.Accept).toBe('image/*,*/*')
    expect(Object.entries(seen[0]!.headers).find(([k]) => k.toLowerCase() === 'cookie')?.[1]).toContain('JSESSIONID=abc')
  })

  it('adds nothing and makes no request when the page names no pictures', async () => {
    let calls = 0
    setTestTransport(async () => {
      calls++
      return new Response('')
    })
    const r = result()
    expect(await downloadViewerPictures({ viewerUrl: VIEWER, viewerBody: '<html></html>', cookieJar: new tough.CookieJar() }, r, { outputDir: '', skipFileWrite: true })).toBe(0)
    expect(calls).toBe(0)
  })
})

describe('studyImageToBitmap', () => {
  it('decodes a viewer JPEG to a grayscale bitmap of the same size', () => {
    const bitmap = studyImageToBitmap({ jpegData: jpeg(6, 4, 200) })
    expect([bitmap.width, bitmap.height, bitmap.pixels.length]).toEqual([6, 4, 24])
    for (const v of bitmap.pixels) expect(Math.abs(v - 200)).toBeLessThanOrEqual(2)
  })

  it('refuses an image with neither form of pixels', () => {
    expect(() => studyImageToBitmap({})).toThrow(/no pixel data/)
  })
})
