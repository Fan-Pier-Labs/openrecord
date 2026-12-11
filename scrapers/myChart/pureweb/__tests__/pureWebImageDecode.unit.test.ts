// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, expect, test } from 'bun:test';
import * as zlib from 'zlib';
import type { ParsedDicomImage } from '../dicomDataset';
import { decodePureWebFrame, encodePng16 } from '../pureWebImageDecode';

function image(overrides: Partial<ParsedDicomImage>, samples: number[]): ParsedDicomImage {
  const frame = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => frame.writeUInt16LE(s & 0xffff, i * 2));
  return {
    transferSyntaxUID: '1.2.840.10008.1.2.1',
    rows: 2,
    columns: 2,
    samplesPerPixel: 1,
    photometricInterpretation: 'MONOCHROME2',
    bitsAllocated: 16,
    bitsStored: 12,
    highBit: 11,
    pixelRepresentation: 0,
    planarConfiguration: 0,
    numberOfFrames: 1,
    rescaleSlope: 1,
    rescaleIntercept: 0,
    frames: [frame],
    ...overrides,
  };
}

/** Pull the 16-bit samples back out of a PNG this module wrote. */
function readPng16(png: Buffer): { width: number; height: number; samples: number[] } {
  const idat = png.indexOf('IDAT');
  const length = png.readUInt32BE(idat - 4);
  const raw = zlib.inflateSync(png.subarray(idat + 4, idat + 4 + length));
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  expect(png[24]).toBe(16);
  const samples: number[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) samples.push(raw.readUInt16BE(y * (width * 2 + 1) + 1 + x * 2));
  }
  return { width, height, samples };
}

describe('decodePureWebFrame', () => {
  test('masks overlay bits above BitsStored', () => {
    const dicom = image({}, [0x1fff, 0x0001, 0x8000, 0x0fff]);
    expect([...decodePureWebFrame(dicom, 0).samples]).toEqual([0x0fff, 1, 0, 0x0fff]);
  });

  test('sign-extends signed samples at their stored width', () => {
    const dicom = image({ pixelRepresentation: 1 }, [0x0fff, 0x0800, 5, 0]);
    expect([...decodePureWebFrame(dicom, 0).samples]).toEqual([-1, -2048, 5, 0]);
  });

  test('rejects color rather than guessing', () => {
    expect(() => decodePureWebFrame(image({ samplesPerPixel: 3, photometricInterpretation: 'RGB' }, [0, 0, 0, 0]), 0)).toThrow(/Unsupported pixel layout/);
  });
});

describe('encodePng16', () => {
  test('keeps every 12-bit sample exactly, scaled to fill 16 bits', () => {
    const dicom = image({}, [0, 1, 2048, 4095]);
    const png = readPng16(encodePng16(dicom, decodePureWebFrame(dicom, 0)));
    expect(png).toMatchObject({ width: 2, height: 2 });
    expect(png.samples).toEqual([0, 16, 32768, 65520]);
    expect(png.samples.map((s) => s >> 4)).toEqual([0, 1, 2048, 4095]);
  });

  test('offsets signed data so it is reversible', () => {
    const dicom = image({ pixelRepresentation: 1 }, [-2048, -1, 0, 2047]);
    const png = readPng16(encodePng16(dicom, decodePureWebFrame(dicom, 0)));
    expect(png.samples.map((s) => (s >> 4) - 2048)).toEqual([-2048, -1, 0, 2047]);
  });
});
