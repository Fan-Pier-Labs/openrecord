// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Just enough DICOM dataset parsing to decode one frame: walk Explicit VR
 * Little Endian elements, pull the display tags {@link ParsedDicomImage}
 * needs, and pull the encapsulated `PixelData` fragments out whole without
 * decoding them (that's {@link decodePureWebDicomToJpeg}'s job).
 *
 * Scope, deliberately: single-frame, grayscale (`SamplesPerPixel` 1),
 * `MONOCHROME1`/`MONOCHROME2`. Every real study seen so far (two X-ray studies
 * on one live instance) was exactly that. A study this can't read
 * throws a specific, named error rather than guessing at a wider format — see
 * [`README.md`](README.md).
 *
 * The File Meta group is *always* Explicit VR Little Endian regardless of the
 * main dataset's transfer syntax (DICOM PS3.10 §7.1); every transfer syntax
 * this module supports (JPEG Lossless) *also* uses Explicit VR Little Endian
 * for the main dataset (PS3.5 Table A-1 — only the encapsulated `PixelData`
 * is special). So one element walker serves both halves of the file.
 */

/** The two JPEG Lossless transfer syntaxes seen on real studies. Anything else is reported, not guessed at. */
export const SUPPORTED_TRANSFER_SYNTAXES = [
  '1.2.840.10008.1.2.4.57', // JPEG Lossless, Nonhierarchical (Process 14)
  '1.2.840.10008.1.2.4.70', // JPEG Lossless, Nonhierarchical, First-Order Prediction (Process 14 [Selection 1])
] as const;

export interface ParsedDicomImage {
  transferSyntaxUID: string;
  rows: number;
  columns: number;
  samplesPerPixel: number;
  photometricInterpretation: string;
  bitsAllocated: number;
  bitsStored: number;
  pixelRepresentation: number;
  numberOfFrames: number;
  rescaleSlope: number;
  rescaleIntercept: number;
  windowCenter?: number;
  windowWidth?: number;
  /** The frame's JPEG Lossless codestream fragments, concatenated. */
  encapsulatedPixelData: Buffer;
}

const TAG = {
  FILE_META_GROUP_LENGTH: 0x00020000,
  TRANSFER_SYNTAX_UID: 0x00020010,
  SAMPLES_PER_PIXEL: 0x00280002,
  PHOTOMETRIC_INTERPRETATION: 0x00280004,
  NUMBER_OF_FRAMES: 0x00280008,
  ROWS: 0x00280010,
  COLUMNS: 0x00280011,
  BITS_ALLOCATED: 0x00280100,
  BITS_STORED: 0x00280101,
  PIXEL_REPRESENTATION: 0x00280103,
  WINDOW_CENTER: 0x00281050,
  WINDOW_WIDTH: 0x00281051,
  RESCALE_INTERCEPT: 0x00281052,
  RESCALE_SLOPE: 0x00281053,
  PIXEL_DATA: 0x7fe00010,
} as const;

// VRs whose length field is 4 bytes (after 2 reserved bytes), per PS3.5 §7.1.2.
const LONG_LENGTH_VRS = new Set(['OB', 'OW', 'OF', 'OD', 'OL', 'SQ', 'UC', 'UR', 'UT', 'UN']);
const UNDEFINED_LENGTH = 0xffffffff;
const ITEM_TAG = 0xfffee000;
const SEQUENCE_DELIMITATION_TAG = 0xfffee0dd;
const ITEM_DELIMITATION_TAG = 0xfffee00d;

interface RawElement {
  tag: number;
  vr: string;
  value: Buffer;
  /** Only set for `PixelData` with undefined length — see {@link readEncapsulatedPixelData}. */
  encapsulatedFragments?: Buffer[];
}

function readElement(buf: Buffer, offset: number): { element: RawElement; next: number } {
  const group = buf.readUInt16LE(offset);
  const elementNum = buf.readUInt16LE(offset + 2);
  const tag = ((group << 16) | elementNum) >>> 0;
  const vr = buf.toString('ascii', offset + 4, offset + 6);

  let valueOffset: number;
  let length: number;
  if (LONG_LENGTH_VRS.has(vr)) {
    length = buf.readUInt32LE(offset + 8);
    valueOffset = offset + 12;
  } else {
    length = buf.readUInt16LE(offset + 6);
    valueOffset = offset + 8;
  }

  if (vr === 'OB' && length === UNDEFINED_LENGTH) {
    const { fragments, next } = readEncapsulatedPixelData(buf, valueOffset);
    return { element: { tag, vr, value: Buffer.alloc(0), encapsulatedFragments: fragments }, next };
  }
  if (vr === 'SQ' && length === UNDEFINED_LENGTH) {
    // Not needed for any tag this module reads — skip its items without
    // interpreting them.
    const next = skipSequenceItems(buf, valueOffset);
    return { element: { tag, vr, value: Buffer.alloc(0) }, next };
  }

  return { element: { tag, vr, value: buf.subarray(valueOffset, valueOffset + length) }, next: valueOffset + length };
}

/** Walk `(FFFE,E000)` items until the Sequence Delimitation Item, concatenating every fragment after the first (the Basic Offset Table). */
function readEncapsulatedPixelData(buf: Buffer, offset: number): { fragments: Buffer[]; next: number } {
  const fragments: Buffer[] = [];
  let pos = offset;
  let isFirst = true;
  while (pos < buf.length) {
    const itemTag = ((buf.readUInt16LE(pos) << 16) | buf.readUInt16LE(pos + 2)) >>> 0;
    const itemLength = buf.readUInt32LE(pos + 4);
    pos += 8;
    if (itemTag === SEQUENCE_DELIMITATION_TAG) break;
    if (itemTag !== ITEM_TAG) throw new Error(`Expected a PixelData item at offset ${pos - 8}, got tag 0x${itemTag.toString(16)}`);
    if (!isFirst) fragments.push(buf.subarray(pos, pos + itemLength)); // skip the Basic Offset Table (first item)
    isFirst = false;
    pos += itemLength;
  }
  return { fragments, next: pos };
}

function skipSequenceItems(buf: Buffer, offset: number): number {
  let pos = offset;
  while (pos < buf.length) {
    const itemTag = ((buf.readUInt16LE(pos) << 16) | buf.readUInt16LE(pos + 2)) >>> 0;
    const itemLength = buf.readUInt32LE(pos + 4);
    pos += 8;
    if (itemTag === SEQUENCE_DELIMITATION_TAG) break;
    pos += itemLength === UNDEFINED_LENGTH ? skipUndefinedLengthItem(buf, pos) - pos : itemLength;
  }
  return pos;
}

function skipUndefinedLengthItem(buf: Buffer, offset: number): number {
  let pos = offset;
  while (pos < buf.length) {
    const tag = ((buf.readUInt16LE(pos) << 16) | buf.readUInt16LE(pos + 2)) >>> 0;
    const length = buf.readUInt32LE(pos + 4);
    pos += 8;
    if (tag === ITEM_DELIMITATION_TAG) break;
    pos += length;
  }
  return pos;
}

function parseUSAt(value: Buffer): number {
  return value.readUInt16LE(0);
}

function parseDS(value: Buffer): number {
  // DS (Decimal String) can be multi-valued (`\`-separated); callers that
  // care about more than the first value don't exist yet.
  const text = value.toString('ascii').split('\\')[0]!.trim(); // split always returns at least one element
  return Number.parseFloat(text);
}

function parseIS(value: Buffer): number {
  return Number.parseInt(value.toString('ascii').trim(), 10);
}

/**
 * Parse one DICOM file's dataset, returning the tags and raw encapsulated
 * `PixelData` {@link decodePureWebDicomToJpeg} needs.
 *
 * Throws (does not return a partial result) if the preamble/magic is
 * missing, the transfer syntax isn't one of {@link SUPPORTED_TRANSFER_SYNTAXES},
 * or `PixelData` isn't encapsulated the way those two transfer syntaxes
 * require.
 */
export function parseDicomFile(buf: Buffer): ParsedDicomImage {
  if (buf.length < 132 || buf.toString('ascii', 128, 132) !== 'DICM') {
    throw new Error('Not a DICOM file (missing 128-byte preamble / "DICM" magic)');
  }

  let pos = 132;
  let transferSyntaxUID: string | undefined;
  // File Meta group: read until the group changes, or the declared group
  // length is exhausted — either stop condition alone can be wrong on a
  // malformed file, so both are checked.
  let metaEnd: number | undefined;
  while (pos < buf.length) {
    const group = buf.readUInt16LE(pos);
    if (group !== 0x0002) break;
    const { element, next } = readElement(buf, pos);
    if (element.tag === TAG.FILE_META_GROUP_LENGTH) metaEnd = next + parseUSOrUL(element.value);
    if (element.tag === TAG.TRANSFER_SYNTAX_UID) transferSyntaxUID = nullTrim(element.value.toString('ascii'));
    pos = next;
    if (metaEnd !== undefined && pos >= metaEnd) break;
  }

  if (!transferSyntaxUID) throw new Error('DICOM file carries no Transfer Syntax UID in its File Meta group');
  if (!(SUPPORTED_TRANSFER_SYNTAXES as readonly string[]).includes(transferSyntaxUID)) {
    throw new Error(`Unsupported DICOM transfer syntax ${transferSyntaxUID} — only JPEG Lossless is implemented`);
  }

  const tags: Partial<ParsedDicomImage> = {
    transferSyntaxUID,
    samplesPerPixel: 1,
    rescaleSlope: 1,
    rescaleIntercept: 0,
    numberOfFrames: 1,
  };
  let encapsulatedFragments: Buffer[] | undefined;

  while (pos < buf.length) {
    const { element, next } = readElement(buf, pos);
    pos = next;
    switch (element.tag) {
      case TAG.SAMPLES_PER_PIXEL: tags.samplesPerPixel = parseUSAt(element.value); break;
      case TAG.PHOTOMETRIC_INTERPRETATION: tags.photometricInterpretation = nullTrim(element.value.toString('ascii')); break;
      case TAG.NUMBER_OF_FRAMES: tags.numberOfFrames = parseIS(element.value); break;
      case TAG.ROWS: tags.rows = parseUSAt(element.value); break;
      case TAG.COLUMNS: tags.columns = parseUSAt(element.value); break;
      case TAG.BITS_ALLOCATED: tags.bitsAllocated = parseUSAt(element.value); break;
      case TAG.BITS_STORED: tags.bitsStored = parseUSAt(element.value); break;
      case TAG.PIXEL_REPRESENTATION: tags.pixelRepresentation = parseUSAt(element.value); break;
      case TAG.WINDOW_CENTER: tags.windowCenter = parseDS(element.value); break;
      case TAG.WINDOW_WIDTH: tags.windowWidth = parseDS(element.value); break;
      case TAG.RESCALE_INTERCEPT: tags.rescaleIntercept = parseDS(element.value); break;
      case TAG.RESCALE_SLOPE: tags.rescaleSlope = parseDS(element.value); break;
      case TAG.PIXEL_DATA:
        encapsulatedFragments = element.encapsulatedFragments;
        break;
    }
  }

  if (!encapsulatedFragments) {
    throw new Error('PixelData is not encapsulated — expected a JPEG Lossless fragment sequence');
  }
  if (tags.rows === undefined || tags.columns === undefined || tags.bitsAllocated === undefined ||
      tags.bitsStored === undefined || tags.pixelRepresentation === undefined || tags.photometricInterpretation === undefined) {
    throw new Error('DICOM file is missing a required image tag (Rows/Columns/BitsAllocated/BitsStored/PixelRepresentation/PhotometricInterpretation)');
  }

  return { ...tags, encapsulatedPixelData: Buffer.concat(encapsulatedFragments) } as ParsedDicomImage;
}

function parseUSOrUL(value: Buffer): number {
  return value.length === 2 ? value.readUInt16LE(0) : value.readUInt32LE(0);
}

function nullTrim(s: string): string {
  return s.replace(/\0+$/, '').trim();
}
