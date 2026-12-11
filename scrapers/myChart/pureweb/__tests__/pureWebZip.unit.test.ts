// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, expect, test } from 'bun:test';
import * as zlib from 'node:zlib';
import { readZipEntries } from '../pureWebZip';

/** Build a minimal valid ZIP (store or deflate) for one or more entries, for tests only. */
function buildZip(files: { name: string; data: Buffer; deflate?: boolean }[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const compressed = file.deflate ? zlib.deflateRawSync(file.data) : file.data;
    const method = file.deflate ? 8 : 0;
    const nameBuf = Buffer.from(file.name, 'utf-8');

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4); // version needed
    localHeader.writeUInt16LE(0, 6); // flags
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(0, 10); // mod time
    localHeader.writeUInt16LE(0, 12); // mod date
    localHeader.writeUInt32LE(0, 14); // crc32 (unused by the reader)
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(file.data.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra length

    localParts.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0, 8); // flags
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(0, 16); // crc32
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(file.data.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra length
    centralHeader.writeUInt16LE(0, 32); // comment length
    centralHeader.writeUInt16LE(0, 34); // disk number
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const localData = Buffer.concat(localParts);

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(localData.length, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([localData, centralDir, eocd]);
}

describe('readZipEntries', () => {
  test('reads a single stored (uncompressed) entry', () => {
    const zip = buildZip([{ name: 'series1/instance1.dcm', data: Buffer.from('hello dicom') }]);
    const entries = readZipEntries(zip);
    expect(entries).toHaveLength(1);
    expect(entries[0]!.name).toBe('series1/instance1.dcm');
    expect(entries[0]!.data.toString()).toBe('hello dicom');
  });

  test('reads multiple entries, mixing stored and deflated', () => {
    const zip = buildZip([
      { name: 'series1/instance1.dcm', data: Buffer.from('a'.repeat(500)), deflate: true },
      { name: 'series2/instance1.dcm', data: Buffer.from('plain bytes') },
    ]);
    const entries = readZipEntries(zip);
    expect(entries.map((e) => e.name)).toEqual(['series1/instance1.dcm', 'series2/instance1.dcm']);
    expect(entries[0]!.data.toString()).toBe('a'.repeat(500));
    expect(entries[1]!.data.toString()).toBe('plain bytes');
  });

  test('throws on a non-ZIP buffer', () => {
    expect(() => readZipEntries(Buffer.from('not a zip'))).toThrow(/end-of-central-directory/);
  });
});
