// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Just enough ZIP reading to pull the `.dcm` entries out of
 * `/pureweb/data/downloadStudy`'s response — a central-directory walk plus
 * `zlib.inflateRawSync` for deflated entries. Not a general-purpose ZIP
 * reader: no Zip64, no encryption, no streaming — the study ZIPs observed
 * are a handful of whole DICOM files, tens of megabytes at most.
 */

import * as zlib from 'node:zlib';

export interface ZipEntry {
  name: string;
  data: Buffer;
}

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIR_SIGNATURE = 0x02014b50;
const LOCAL_FILE_SIGNATURE = 0x04034b50;

/** Read every entry out of a ZIP buffer. */
export function readZipEntries(buf: Buffer): ZipEntry[] {
  const eocdOffset = findEndOfCentralDirectory(buf);
  if (eocdOffset === -1) throw new Error('Not a ZIP file (no end-of-central-directory record)');

  const entryCount = buf.readUInt16LE(eocdOffset + 10);
  const centralDirOffset = buf.readUInt32LE(eocdOffset + 16);

  const entries: ZipEntry[] = [];
  let pos = centralDirOffset;
  for (let i = 0; i < entryCount; i++) {
    if (buf.readUInt32LE(pos) !== CENTRAL_DIR_SIGNATURE) {
      throw new Error(`Expected a central directory entry at offset ${pos}`);
    }
    const compressionMethod = buf.readUInt16LE(pos + 10);
    const compressedSize = buf.readUInt32LE(pos + 20);
    const nameLength = buf.readUInt16LE(pos + 28);
    const extraLength = buf.readUInt16LE(pos + 30);
    const commentLength = buf.readUInt16LE(pos + 32);
    const localHeaderOffset = buf.readUInt32LE(pos + 42);
    const name = buf.toString('utf-8', pos + 46, pos + 46 + nameLength);

    entries.push({ name, data: readLocalFile(buf, localHeaderOffset, compressionMethod, compressedSize) });

    pos += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function readLocalFile(buf: Buffer, offset: number, compressionMethod: number, compressedSize: number): Buffer {
  if (buf.readUInt32LE(offset) !== LOCAL_FILE_SIGNATURE) {
    throw new Error(`Expected a local file header at offset ${offset}`);
  }
  const nameLength = buf.readUInt16LE(offset + 26);
  const extraLength = buf.readUInt16LE(offset + 28);
  const dataStart = offset + 30 + nameLength + extraLength;
  const compressed = buf.subarray(dataStart, dataStart + compressedSize);

  if (compressionMethod === 0) return Buffer.from(compressed); // stored, no compression
  if (compressionMethod === 8) return zlib.inflateRawSync(compressed); // deflate
  throw new Error(`Unsupported ZIP compression method ${compressionMethod}`);
}

function findEndOfCentralDirectory(buf: Buffer): number {
  // The EOCD record is the last thing in the file, but a comment field after
  // it can push it back up to 65KB from the end.
  const searchStart = Math.max(0, buf.length - 65_557);
  for (let i = buf.length - 22; i >= searchStart; i--) {
    if (buf.readUInt32LE(i) === EOCD_SIGNATURE) return i;
  }
  return -1;
}
