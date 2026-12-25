// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, expect, test } from 'bun:test';
import * as zlib from 'zlib';
import jpegJs from 'jpeg-js';
import type { ParsedDicomImage } from '../dicomDataset';
import { decodePureWebFrame, encodePng16, renderWindowedJpeg } from '../pureWebImageDecode';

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

  test('reads 8-bit samples', () => {
    const dicom = image({ bitsAllocated: 8, bitsStored: 8, frames: [Buffer.from([0, 7, 200, 255])] }, []);
    expect([...decodePureWebFrame(dicom, 0).samples]).toEqual([0, 7, 200, 255]);
  });

  test('rejects an unsupported BitsAllocated', () => {
    expect(() => decodePureWebFrame(image({ bitsAllocated: 32 }, [0, 0, 0, 0]), 0)).toThrow(/BitsAllocated=32/);
  });

  test('rejects a frame index past the end', () => {
    expect(() => decodePureWebFrame(image({}, [0, 0, 0, 0]), 1)).toThrow(/Frame 1 does not exist/);
  });

  test('rejects a frame shorter than Rows x Columns', () => {
    expect(() => decodePureWebFrame(image({}, [0, 0]), 0)).toThrow(/decoded to 4 bytes, expected 8/);
  });
});

/** Mean luminance of a JPEG this module wrote (grayscale, so the red channel will do). */
function meanGray(jpeg: { buffer: Uint8Array }): number {
  const { data } = jpegJs.decode(jpeg.buffer);
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum += data[i]!;
  return sum / (data.length / 4);
}

describe('renderWindowedJpeg', () => {
  const uniform = (value: number) => ({ rows: 8, columns: 8, samples: new Int32Array(64).fill(value) });

  test('applies the modality LUT, then the file window', () => {
    // 100 * 2 - 100 = 100, the middle of a 0..200 window.
    const dicom = image({ rows: 8, columns: 8, rescaleSlope: 2, rescaleIntercept: -100, windowCenter: 100, windowWidth: 200 }, []);
    const jpeg = renderWindowedJpeg(dicom, uniform(100));
    expect(jpeg).toMatchObject({ width: 8, height: 8 });
    expect(Math.abs(meanGray(jpeg) - 128)).toBeLessThan(3);
  });

  test('clamps values outside the window', () => {
    const dicom = image({ rows: 8, columns: 8, windowCenter: 0, windowWidth: 10 }, []);
    expect(meanGray(renderWindowedJpeg(dicom, uniform(1000)))).toBeGreaterThan(252);
    expect(meanGray(renderWindowedJpeg(dicom, uniform(-1000)))).toBeLessThan(3);
  });

  test('falls back to min/max without a window, and inverts MONOCHROME1', () => {
    const flat = uniform(500); // min == max, so every pixel sits at the bottom of the range
    expect(meanGray(renderWindowedJpeg(image({ rows: 8, columns: 8 }, []), flat))).toBeLessThan(3);
    expect(meanGray(renderWindowedJpeg(image({ rows: 8, columns: 8, photometricInterpretation: 'MONOCHROME1' }, []), flat))).toBeGreaterThan(252);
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
