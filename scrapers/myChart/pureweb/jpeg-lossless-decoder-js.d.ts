// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

// `jpeg-lossless-decoder-js@2.1.2` declares a `types` field in package.json
// (`release/lossless.d.ts`) but does not actually ship that file in the
// published tarball — verified against the unpkg listing. This is the one
// piece of its surface we use.
declare module 'jpeg-lossless-decoder-js' {
  export class Decoder {
    constructor(buffer?: ArrayBuffer | null, numBytes?: number);
    /** Returns the decompressed samples as a raw `ArrayBuffer`. */
    decompress(buffer: ArrayBuffer, offset?: number, length?: number): ArrayBuffer;
  }
}
