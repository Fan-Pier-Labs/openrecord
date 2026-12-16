// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, expect, test } from 'bun:test';
import { parseDicomFile } from '../dicomDataset';

/** Build one Explicit VR Little Endian element with a short (2-byte) length field. */
function shortElement(group: number, element: number, vr: string, value: Buffer): Buffer {
  const padded = value.length % 2 === 0 ? value : Buffer.concat([value, Buffer.from(vr === 'UI' ? [0] : [0x20])]);
  const header = Buffer.alloc(8);
  header.writeUInt16LE(group, 0);
  header.writeUInt16LE(element, 2);
  header.write(vr, 4, 'ascii');
  header.writeUInt16LE(padded.length, 6);
  return Buffer.concat([header, padded]);
}

function usElement(group: number, element: number, value: number): Buffer {
  const v = Buffer.alloc(2);
  v.writeUInt16LE(value, 0);
  return shortElement(group, element, 'US', v);
}

function strElement(group: number, element: number, vr: string, text: string): Buffer {
  return shortElement(group, element, vr, Buffer.from(text, 'ascii'));
}

/** Encapsulated `PixelData`: an empty Basic Offset Table item, then one fragment item, then the Sequence Delimitation Item. */
function encapsulatedPixelData(fragment: Buffer): Buffer {
  const header = Buffer.alloc(12);
  header.writeUInt16LE(0x7fe0, 0);
  header.writeUInt16LE(0x0010, 2);
  header.write('OB', 4, 'ascii');
  header.writeUInt16LE(0, 6); // reserved
  header.writeUInt32LE(0xffffffff, 8); // undefined length

  const offsetTableItem = Buffer.alloc(8);
  offsetTableItem.writeUInt16LE(0xfffe, 0);
  offsetTableItem.writeUInt16LE(0xe000, 2);
  offsetTableItem.writeUInt32LE(0, 4); // empty Basic Offset Table

  const fragmentItem = Buffer.alloc(8);
  fragmentItem.writeUInt16LE(0xfffe, 0);
  fragmentItem.writeUInt16LE(0xe000, 2);
  fragmentItem.writeUInt32LE(fragment.length, 4);

  const delimiter = Buffer.alloc(8);
  delimiter.writeUInt16LE(0xfffe, 0);
  delimiter.writeUInt16LE(0xe0dd, 2);
  delimiter.writeUInt32LE(0, 4);

  return Buffer.concat([header, offsetTableItem, fragmentItem, fragment, delimiter]);
}

/** A minimal, synthetic (not real-patient) DICOM file with JPEG Lossless transfer syntax. */
function buildSyntheticDicom(opts: { transferSyntaxUID?: string; fragment?: Buffer } = {}): Buffer {
  const transferSyntaxUID = opts.transferSyntaxUID ?? '1.2.840.10008.1.2.4.70';
  const fragment = opts.fragment ?? Buffer.from('FAKE-JPEG-LOSSLESS-FRAGMENT');

  const metaElements = Buffer.concat([strElement(0x0002, 0x0010, 'UI', transferSyntaxUID)]);
  const metaGroupLength = usLikeLength(metaElements.length);

  const datasetElements = Buffer.concat([
    usElement(0x0028, 0x0002, 1), // SamplesPerPixel
    strElement(0x0028, 0x0004, 'CS', 'MONOCHROME2'), // PhotometricInterpretation
    usElement(0x0028, 0x0010, 4), // Rows
    usElement(0x0028, 0x0011, 4), // Columns
    usElement(0x0028, 0x0100, 16), // BitsAllocated
    usElement(0x0028, 0x0101, 16), // BitsStored
    usElement(0x0028, 0x0103, 0), // PixelRepresentation
    strElement(0x0028, 0x1050, 'DS', '128'), // WindowCenter
    strElement(0x0028, 0x1051, 'DS', '256'), // WindowWidth
    strElement(0x0028, 0x1052, 'DS', '0'), // RescaleIntercept
    strElement(0x0028, 0x1053, 'DS', '1'), // RescaleSlope
    encapsulatedPixelData(fragment),
  ]);

  const preamble = Buffer.alloc(128);
  const magic = Buffer.from('DICM', 'ascii');
  return Buffer.concat([preamble, magic, usLikeElement(0x0002, 0x0000, metaGroupLength), metaElements, datasetElements]);
}

function usLikeLength(n: number): number {
  return n;
}

function usLikeElement(group: number, element: number, value: number): Buffer {
  const v = Buffer.alloc(4);
  v.writeUInt32LE(value, 0);
  return shortElement(group, element, 'UL', v);
}

describe('parseDicomFile', () => {
  test('parses the display tags and the encapsulated PixelData fragment', () => {
    const parsed = parseDicomFile(buildSyntheticDicom());
    expect(parsed.transferSyntaxUID).toBe('1.2.840.10008.1.2.4.70');
    expect(parsed.rows).toBe(4);
    expect(parsed.columns).toBe(4);
    expect(parsed.samplesPerPixel).toBe(1);
    expect(parsed.photometricInterpretation).toBe('MONOCHROME2');
    expect(parsed.bitsAllocated).toBe(16);
    expect(parsed.bitsStored).toBe(16);
    expect(parsed.pixelRepresentation).toBe(0);
    expect(parsed.windowCenter).toBe(128);
    expect(parsed.windowWidth).toBe(256);
    expect(parsed.rescaleSlope).toBe(1);
    expect(parsed.rescaleIntercept).toBe(0);
    expect(parsed.numberOfFrames).toBe(1);
    expect(parsed.frames[0]!.toString()).toBe('FAKE-JPEG-LOSSLESS-FRAGMENT');
  });

  test('concatenates multiple fragments of one frame', () => {
    // Not exercised by the single-fragment helper above — build the item
    // sequence directly with two fragments after the offset table.
    const header = Buffer.alloc(12);
    header.writeUInt16LE(0x7fe0, 0);
    header.writeUInt16LE(0x0010, 2);
    header.write('OB', 4, 'ascii');
    header.writeUInt16LE(0, 6);
    header.writeUInt32LE(0xffffffff, 8);
    const item = (data: Buffer) => {
      const h = Buffer.alloc(8);
      h.writeUInt16LE(0xfffe, 0);
      h.writeUInt16LE(0xe000, 2);
      h.writeUInt32LE(data.length, 4);
      return Buffer.concat([h, data]);
    };
    const delimiter = Buffer.alloc(8);
    delimiter.writeUInt16LE(0xfffe, 0);
    delimiter.writeUInt16LE(0xe0dd, 2);

    const pixelData = Buffer.concat([
      header,
      item(Buffer.alloc(0)), // offset table
      item(Buffer.from('frag1-')),
      item(Buffer.from('frag2')),
      delimiter,
    ]);

    const metaElements = strElement(0x0002, 0x0010, 'UI', '1.2.840.10008.1.2.4.57');
    const datasetElements = Buffer.concat([
      usElement(0x0028, 0x0002, 1),
      strElement(0x0028, 0x0004, 'CS', 'MONOCHROME2'),
      usElement(0x0028, 0x0010, 2),
      usElement(0x0028, 0x0011, 2),
      usElement(0x0028, 0x0100, 16),
      usElement(0x0028, 0x0101, 16),
      usElement(0x0028, 0x0103, 0),
      pixelData,
    ]);
    const buf = Buffer.concat([
      Buffer.alloc(128),
      Buffer.from('DICM', 'ascii'),
      usLikeElement(0x0002, 0x0000, metaElements.length),
      metaElements,
      datasetElements,
    ]);

    const parsed = parseDicomFile(buf);
    expect(parsed.frames[0]!.toString()).toBe('frag1-frag2');
  });

  test('throws for a missing preamble/magic', () => {
    expect(() => parseDicomFile(Buffer.from('not a dicom file'))).toThrow(/preamble/);
  });

  test('throws for an unsupported transfer syntax', () => {
    expect(() => parseDicomFile(buildSyntheticDicom({ transferSyntaxUID: '1.2.840.10008.1.2.4.50' }))).toThrow(/Unsupported DICOM transfer syntax/);
  });
});

/** Native OW PixelData (defined length) for an uncompressed file. */
function nativePixelData(samples: number[]): Buffer {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(s, i * 2));
  const header = Buffer.alloc(12);
  header.writeUInt16LE(0x7fe0, 0);
  header.writeUInt16LE(0x0010, 2);
  header.write('OW', 4, 'ascii');
  header.writeUInt32LE(data.length, 8);
  return Buffer.concat([header, data]);
}

function buildNativeDicom(frames: number[][]): Buffer {
  const meta = strElement(0x0002, 0x0010, 'UI', '1.2.840.10008.1.2.1');
  const dataset = Buffer.concat([
    strElement(0x0008, 0x0060, 'CS', 'MR'),
    strElement(0x0008, 0x103e, 'LO', 'SYNTHETIC SERIES'),
    strElement(0x0020, 0x000e, 'UI', '1.2.3.4'),
    strElement(0x0020, 0x0011, 'IS', '7'),
    strElement(0x0020, 0x0013, 'IS', '12'),
    strElement(0x0020, 0x0032, 'DS', '-10.5\\4\\33.25'),
    strElement(0x0020, 0x1041, 'DS', '33.25'),
    strElement(0x0018, 0x0050, 'DS', '3'),
    strElement(0x0028, 0x0008, 'IS', String(frames.length)),
    usElement(0x0028, 0x0002, 1),
    strElement(0x0028, 0x0004, 'CS', 'MONOCHROME2'),
    usElement(0x0028, 0x0010, 2),
    usElement(0x0028, 0x0011, 2),
    strElement(0x0028, 0x0030, 'DS', '0.5\\0.75'),
    usElement(0x0028, 0x0100, 16),
    usElement(0x0028, 0x0101, 12),
    usElement(0x0028, 0x0102, 11),
    usElement(0x0028, 0x0103, 1),
    nativePixelData(frames.flat()),
  ]);
  return Buffer.concat([Buffer.alloc(128), Buffer.from('DICM'), usLikeElement(0x0002, 0x0000, meta.length), meta, dataset]);
}

describe('parseDicomFile, uncompressed', () => {
  test('reads series, slice position and pixel geometry tags', () => {
    const parsed = parseDicomFile(buildNativeDicom([[0, 1, 2, 3]]));
    expect(parsed).toMatchObject({
      modality: 'MR',
      seriesDescription: 'SYNTHETIC SERIES',
      seriesInstanceUID: '1.2.3.4',
      seriesNumber: 7,
      instanceNumber: 12,
      imagePositionPatient: [-10.5, 4, 33.25],
      sliceLocation: 33.25,
      sliceThickness: 3,
      pixelSpacing: [0.5, 0.75],
      bitsStored: 12,
      highBit: 11,
    });
  });

  test('splits native PixelData evenly into frames', () => {
    const parsed = parseDicomFile(buildNativeDicom([[1, 2, 3, 4], [5, 6, 7, 8]]));
    expect(parsed.frames).toHaveLength(2);
    expect(parsed.frames[1]!.readInt16LE(0)).toBe(5);
  });
});

/** An `(FFFE,xxxx)` item header: the tag and its 4-byte length, no VR. */
function itemHeader(element: number, length: number): Buffer {
  const h = Buffer.alloc(8);
  h.writeUInt16LE(0xfffe, 0);
  h.writeUInt16LE(element, 2);
  h.writeUInt32LE(length, 4);
  return h;
}

const IMAGE_TAGS = [
  usElement(0x0028, 0x0002, 1),
  strElement(0x0028, 0x0004, 'CS', 'MONOCHROME2'),
  usElement(0x0028, 0x0010, 2),
  usElement(0x0028, 0x0011, 2),
  usElement(0x0028, 0x0100, 16),
  usElement(0x0028, 0x0101, 16),
  usElement(0x0028, 0x0103, 0),
];

function dicomWith(transferSyntaxUID: string, dataset: Buffer[]): Buffer {
  const meta = strElement(0x0002, 0x0010, 'UI', transferSyntaxUID);
  return Buffer.concat([Buffer.alloc(128), Buffer.from('DICM'), usLikeElement(0x0002, 0x0000, meta.length), meta, ...dataset]);
}

/** Undefined-length encapsulated PixelData with the given items after an empty offset table. */
function encapsulated(fragments: Buffer[]): Buffer {
  const header = Buffer.alloc(12);
  header.writeUInt16LE(0x7fe0, 0);
  header.writeUInt16LE(0x0010, 2);
  header.write('OB', 4, 'ascii');
  header.writeUInt32LE(0xffffffff, 8);
  return Buffer.concat([
    header,
    itemHeader(0xe000, 0),
    ...fragments.flatMap((f) => [itemHeader(0xe000, f.length), f]),
    itemHeader(0xe0dd, 0),
  ]);
}

describe('parseDicomFile, structure and errors', () => {
  test('skips an undefined-length sequence, defined- and undefined-length items alike', () => {
    const sqHeader = Buffer.alloc(12);
    sqHeader.writeUInt16LE(0x0008, 0);
    sqHeader.writeUInt16LE(0x1140, 2); // ReferencedImageSequence — not a tag this module reads
    sqHeader.write('SQ', 4, 'ascii');
    sqHeader.writeUInt32LE(0xffffffff, 8);
    const nested = strElement(0x0008, 0x1150, 'UI', '1.2.3');
    const sequence = Buffer.concat([
      sqHeader,
      itemHeader(0xe000, nested.length),
      nested,
      itemHeader(0xe000, 0xffffffff),
      nested,
      itemHeader(0xe00d, 0),
      itemHeader(0xe0dd, 0),
    ]);

    const parsed = parseDicomFile(dicomWith('1.2.840.10008.1.2.4.70', [sequence, ...IMAGE_TAGS, encapsulated([Buffer.from('F')])]));
    expect(parsed.rows).toBe(2);
    expect(parsed.frames[0]!.toString()).toBe('F');
  });

  test('takes one fragment per frame for a multi-frame file', () => {
    const parsed = parseDicomFile(
      dicomWith('1.2.840.10008.1.2.4.70', [strElement(0x0028, 0x0008, 'IS', '2'), ...IMAGE_TAGS, encapsulated([Buffer.from('A'), Buffer.from('B')])]),
    );
    expect(parsed.frames.map((f) => f.toString())).toEqual(['A', 'B']);
  });

  test('throws when frames and fragments do not line up', () => {
    const buf = dicomWith('1.2.840.10008.1.2.4.70', [strElement(0x0028, 0x0008, 'IS', '3'), ...IMAGE_TAGS, encapsulated([Buffer.from('A'), Buffer.from('B')])]);
    expect(() => parseDicomFile(buf)).toThrow(/3 frames in 2 fragments/);
  });

  test('throws on a stray tag inside encapsulated PixelData', () => {
    const pixelData = encapsulated([Buffer.from('A')]);
    pixelData.writeUInt16LE(0x1234, 12); // corrupt the offset-table item's tag
    expect(() => parseDicomFile(dicomWith('1.2.840.10008.1.2.4.70', [...IMAGE_TAGS, pixelData]))).toThrow(/Expected a PixelData item/);
  });

  test('throws when the File Meta group has no transfer syntax', () => {
    const meta = strElement(0x0002, 0x0002, 'UI', '1.2.840.10008.5.1.4.1.1.1');
    const buf = Buffer.concat([Buffer.alloc(128), Buffer.from('DICM'), meta, ...IMAGE_TAGS]);
    expect(() => parseDicomFile(buf)).toThrow(/no Transfer Syntax UID/);
  });

  test('throws when a required image tag is missing', () => {
    expect(() => parseDicomFile(dicomWith('1.2.840.10008.1.2.1', [usElement(0x0028, 0x0010, 2)]))).toThrow(/missing a required image tag/);
  });

  test('throws for an uncompressed file with no PixelData', () => {
    expect(() => parseDicomFile(dicomWith('1.2.840.10008.1.2.1', IMAGE_TAGS))).toThrow(/no native PixelData/);
  });

  test('throws when native PixelData does not divide into the frame count', () => {
    const buf = dicomWith('1.2.840.10008.1.2.1', [strElement(0x0028, 0x0008, 'IS', '3'), ...IMAGE_TAGS, nativePixelData([1, 2, 3, 4])]);
    expect(() => parseDicomFile(buf)).toThrow(/3 frames do not divide evenly/);
  });

  test('throws for a JPEG Lossless file whose PixelData is not encapsulated', () => {
    expect(() => parseDicomFile(dicomWith('1.2.840.10008.1.2.4.70', [...IMAGE_TAGS, nativePixelData([1, 2, 3, 4])]))).toThrow(/not encapsulated/);
  });
});
