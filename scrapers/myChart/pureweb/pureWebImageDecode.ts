// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Turn a parsed DICOM frame into a JPEG: decode the JPEG Lossless codestream
 * to raw samples (`jpeg-lossless-decoder-js` — nothing already in this repo
 * decodes JPEG Lossless; `jpeg-js`, used elsewhere here, only does baseline),
 * apply the modality/VOI windowing math DICOM viewers apply, then reuse the
 * CLO pipeline's own 8-bit-grayscale-to-JPEG encoder so every image this
 * library produces, DICOM or CLO, goes through the same final encode step.
 *
 * Scope matches {@link parseDicomFile}: single-frame, `SamplesPerPixel` 1,
 * `MONOCHROME1`/`MONOCHROME2`. A file outside that throws rather than
 * guessing — see [`README.md`](README.md).
 */

import { Decoder } from 'jpeg-lossless-decoder-js';
import { convertBitmapToJpgPureJs, type PureJsJpeg } from '../clo-image-parser/exporters/to_jpg_purejs';
import type { ParsedDicomImage } from './dicomDataset';

/**
 * Read one sample at `index` out of the decoder's raw output, respecting
 * `bitsAllocated` and `pixelRepresentation` (signed vs. unsigned) — the
 * decoder hands back a tightly-packed buffer at the frame's bit depth, not
 * necessarily sign-extended.
 */
function readSample(view: DataView, index: number, bitsAllocated: number, signed: boolean): number {
  if (bitsAllocated > 8) {
    return signed ? view.getInt16(index * 2, true) : view.getUint16(index * 2, true);
  }
  const byte = view.getUint8(index);
  return signed ? (byte << 24) >> 24 : byte;
}

export function decodePureWebDicomToJpeg(dicom: ParsedDicomImage): PureJsJpeg {
  if (dicom.numberOfFrames !== 1) {
    throw new Error(`Multi-frame DICOM (${dicom.numberOfFrames} frames) is not supported yet — only single-frame studies have been seen`);
  }
  if (dicom.samplesPerPixel !== 1 || !['MONOCHROME1', 'MONOCHROME2'].includes(dicom.photometricInterpretation)) {
    throw new Error(`Unsupported pixel layout: SamplesPerPixel=${dicom.samplesPerPixel}, PhotometricInterpretation=${dicom.photometricInterpretation} — only single-channel grayscale is implemented`);
  }

  const codestream = dicom.encapsulatedPixelData;
  // `Buffer`'s backing store can be a `SharedArrayBuffer`; the decoder wants
  // a plain `ArrayBuffer`, so copy rather than slice the existing one.
  const arrayBuffer = new Uint8Array(codestream).buffer;
  const decoded = new Decoder().decompress(arrayBuffer);
  const view = new DataView(decoded);

  const pixelCount = dicom.rows * dicom.columns;
  const signed = dicom.pixelRepresentation === 1;
  const modalityValues = new Float64Array(pixelCount);
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < pixelCount; i++) {
    const raw = readSample(view, i, dicom.bitsAllocated, signed);
    const value = raw * dicom.rescaleSlope + dicom.rescaleIntercept;
    modalityValues[i] = value;
    if (value < min) min = value;
    if (value > max) max = value;
  }

  const hasWindow = typeof dicom.windowCenter === 'number' && typeof dicom.windowWidth === 'number' && dicom.windowWidth > 0;
  const lower = hasWindow ? dicom.windowCenter! - dicom.windowWidth! / 2 : min;
  const upper = hasWindow ? dicom.windowCenter! + dicom.windowWidth! / 2 : max;
  const range = upper - lower || 1;

  const invert = dicom.photometricInterpretation === 'MONOCHROME1';
  const pixels = new Uint8Array(pixelCount);
  for (let i = 0; i < pixelCount; i++) {
    let v = Math.round(((modalityValues[i]! - lower) / range) * 255);
    if (v < 0) v = 0;
    if (v > 255) v = 255;
    pixels[i] = invert ? 255 - v : v;
  }

  return convertBitmapToJpgPureJs({ pixels, width: dicom.columns, height: dicom.rows });
}
