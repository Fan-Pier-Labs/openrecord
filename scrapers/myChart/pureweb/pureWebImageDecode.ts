// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Turn a parsed DICOM image into pixels at the study's own bit depth, then
 * into the two forms a client saves:
 *
 * - a 16-bit grayscale PNG that keeps every stored sample exactly
 *   ({@link encodePng16}) — the lossless one;
 * - an 8-bit windowed JPEG ({@link renderWindowedJpeg}) — the one a viewer
 *   shows, with the window the file asks for.
 *
 * JPEG Lossless frames are decoded by `jpeg-lossless-decoder-js` (nothing
 * already in this repo decodes them; `jpeg-js` only does baseline); the final
 * JPEG reuses the CLO pipeline's own encoder so every image this library
 * produces goes through one final encode step.
 *
 * Scope matches {@link parseDicomFile}: `SamplesPerPixel` 1,
 * `MONOCHROME1`/`MONOCHROME2`. A file outside that throws rather than
 * guessing — see [`README.md`](README.md).
 */

import * as zlib from 'zlib';
import { Decoder } from 'jpeg-lossless-decoder-js';
import { convertBitmapToJpgPureJs, type PureJsJpeg } from '../clo-image-parser/exporters/to_jpg_purejs';
import { EXPLICIT_VR_LITTLE_ENDIAN, type ParsedDicomImage } from './dicomDataset';

/** One frame's stored samples, sign-extended, exactly as the file holds them. */
export interface PureWebFrameSamples {
  rows: number;
  columns: number;
  samples: Int32Array;
}

function assertGrayscale(dicom: ParsedDicomImage): void {
  if (dicom.samplesPerPixel !== 1 || !['MONOCHROME1', 'MONOCHROME2'].includes(dicom.photometricInterpretation)) {
    throw new Error(`Unsupported pixel layout: SamplesPerPixel=${dicom.samplesPerPixel}, PhotometricInterpretation=${dicom.photometricInterpretation} — only single-channel grayscale is implemented`);
  }
}

/**
 * Read one sample at `index`, respecting `bitsAllocated` and
 * `pixelRepresentation` (signed vs. unsigned). Only the low `bitsStored` bits
 * carry the value; whatever sits above them is overlay or padding, so it is
 * masked off before sign extension.
 */
function readSample(view: DataView, index: number, dicom: ParsedDicomImage): number {
  const signed = dicom.pixelRepresentation === 1;
  const raw = dicom.bitsAllocated > 8 ? view.getUint16(index * 2, true) : view.getUint8(index);
  const masked = dicom.bitsStored >= 16 ? raw : raw & ((1 << dicom.bitsStored) - 1);
  if (!signed) return masked;
  const signBit = 1 << (dicom.bitsStored - 1);
  return masked & signBit ? masked - (signBit << 1) : masked;
}

/** The stored samples of frame `frameIndex`, at the file's own bit depth. */
export function decodePureWebFrame(dicom: ParsedDicomImage, frameIndex: number): PureWebFrameSamples {
  assertGrayscale(dicom);
  if (dicom.bitsAllocated !== 8 && dicom.bitsAllocated !== 16) {
    throw new Error(`BitsAllocated=${dicom.bitsAllocated} is not supported — only 8 and 16`);
  }
  const frame = dicom.frames[frameIndex];
  if (!frame) throw new Error(`Frame ${frameIndex} does not exist (${dicom.frames.length} frames)`);

  let bytes: ArrayBuffer;
  if (dicom.transferSyntaxUID === EXPLICIT_VR_LITTLE_ENDIAN) {
    bytes = new Uint8Array(frame).buffer;
  } else {
    // `Buffer`'s backing store can be a `SharedArrayBuffer`; the decoder wants
    // a plain `ArrayBuffer`, so copy rather than slice the existing one.
    bytes = new Decoder().decompress(new Uint8Array(frame).buffer);
  }

  const pixelCount = dicom.rows * dicom.columns;
  const bytesPerSample = dicom.bitsAllocated / 8;
  if (bytes.byteLength < pixelCount * bytesPerSample) {
    throw new Error(`Frame ${frameIndex} decoded to ${bytes.byteLength} bytes, expected ${pixelCount * bytesPerSample}`);
  }
  const view = new DataView(bytes);
  const samples = new Int32Array(pixelCount);
  for (let i = 0; i < pixelCount; i++) samples[i] = readSample(view, i, dicom);
  return { rows: dicom.rows, columns: dicom.columns, samples };
}

/**
 * An 8-bit JPEG using the window the file asks for, else the frame's own
 * min/max — the modality LUT (`slope * x + intercept`) applied first, as a
 * DICOM viewer does. `MONOCHROME1` is inverted so bright is bright.
 */
export function renderWindowedJpeg(dicom: ParsedDicomImage, frame: PureWebFrameSamples): PureJsJpeg {
  const { samples } = frame;
  const values = new Float64Array(samples.length);
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < samples.length; i++) {
    const value = samples[i]! * dicom.rescaleSlope + dicom.rescaleIntercept;
    values[i] = value;
    if (value < min) min = value;
    if (value > max) max = value;
  }

  const hasWindow = typeof dicom.windowCenter === 'number' && typeof dicom.windowWidth === 'number' && dicom.windowWidth > 0;
  const lower = hasWindow ? dicom.windowCenter! - dicom.windowWidth! / 2 : min;
  const upper = hasWindow ? dicom.windowCenter! + dicom.windowWidth! / 2 : max;
  const range = upper - lower || 1;

  const invert = dicom.photometricInterpretation === 'MONOCHROME1';
  const pixels = new Uint8Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    let v = Math.round(((values[i]! - lower) / range) * 255);
    if (v < 0) v = 0;
    if (v > 255) v = 255;
    pixels[i] = invert ? 255 - v : v;
  }
  return convertBitmapToJpgPureJs({ pixels, width: frame.columns, height: frame.rows });
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

/**
 * A 16-bit grayscale PNG holding every stored sample without loss. Signed
 * data is offset by half its stored range so it is unsigned, then each value
 * is shifted up to fill 16 bits (`value << (16 - bitsStored)`) so the file is
 * not near-black — both steps are exactly reversible from `bitsStored` and
 * `pixelRepresentation`. `MONOCHROME1` is left as stored: inverting it would
 * change the data, not just its presentation.
 */
export function encodePng16(dicom: ParsedDicomImage, frame: PureWebFrameSamples): Buffer {
  const bits = Math.min(dicom.bitsStored, 16);
  const offset = dicom.pixelRepresentation === 1 ? 1 << (bits - 1) : 0;
  const shift = 16 - bits;
  const { rows, columns, samples } = frame;

  const stride = columns * 2 + 1;
  const raw = Buffer.alloc(stride * rows); // filter byte 0 (None) is the zero-fill
  for (let y = 0; y < rows; y++) {
    const row = y * stride + 1;
    for (let x = 0; x < columns; x++) {
      raw.writeUInt16BE(((samples[y * columns + x]! + offset) << shift) & 0xffff, row + x * 2);
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(columns, 0);
  ihdr.writeUInt32BE(rows, 4);
  ihdr[8] = 16; // bit depth
  ihdr[9] = 0; // grayscale
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}
