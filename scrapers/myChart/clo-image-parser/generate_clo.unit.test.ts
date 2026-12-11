// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect } from "bun:test";
import { mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import sharp from "sharp";
import {
  generateTestFiles,
  zigzagEncode,
  forwardHaarLevel,
  encodePixelFile,
  generateGradientH,
  generateGradientV,
  generateCheckerboard,
  generateCircle,
  generateDiagonal,
} from "./generate_clo";
import {
  parseWrapper,
  parsePixelHeader,
  extractTiles,
  tileKey,
  zigzagDecode,
  convertCloToBitmap,
} from "./clo_to_bitmap";
import { encodeCloWrapper } from "../../../shared/cloWrapper";
import { convertBitmapToJpg } from "./exporters/to_jpg";


// ==================== zigzagEncode ====================

describe("zigzagEncode", () => {
  it("encodes known values", () => {
    const input = new Int32Array([0, -1, 1, -2, 2, -3]);
    const result = zigzagEncode(input);
    expect(Array.from(result)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("round-trips with zigzagDecode", () => {
    const original = new Int32Array([0, -1, 1, -50, 50, -32768, 32767]);
    const encoded = zigzagEncode(original);
    const decoded = zigzagDecode(encoded);
    expect(Array.from(decoded)).toEqual(Array.from(original));
  });

  it("handles empty input", () => {
    expect(zigzagEncode(new Int32Array(0)).length).toBe(0);
  });
});

// ==================== forwardHaarLevel ====================

describe("forwardHaarLevel", () => {
  it("produces expected LL for uniform image", () => {
    // A uniform 4x4 image should produce LL = same value, details = 0
    const img = new Uint16Array(16).fill(1000);
    const result = forwardHaarLevel(img, 4, 4, 2, 2);
    for (let i = 0; i < 4; i++) {
      expect(result.ll[i]).toBe(1000);
      expect(result.lh[i]).toBe(0);
      expect(result.hl[i]).toBe(0);
      expect(result.hh[i]).toBe(0);
    }
  });

  it("produces non-zero details for non-uniform image", () => {
    // Simple 4x4 image with variation
    const img = new Uint16Array([
      10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160,
    ]);
    const result = forwardHaarLevel(img, 4, 4, 2, 2);
    // There should be detail coefficients
    let hasDetail = false;
    for (let i = 0; i < 4; i++) {
      if (result.lh[i] !== 0 || result.hl[i] !== 0 || result.hh[i] !== 0) {
        hasDetail = true;
        break;
      }
    }
    expect(hasDetail).toBe(true);
  });
});

// ==================== parsePixelHeader on encoded files ====================

describe("encodePixelFile header", () => {
  it("produces valid CLOCLHAAR header for 512x512", () => {
    const img = generateGradientH(512, 512);
    const data = encodePixelFile(img, 512, 512);
    const header = parsePixelHeader(Buffer.from(data));
    expect(header.width).toBe(512);
    expect(header.height).toBe(512);
  });

  it("produces valid header for odd dimensions (510x510)", () => {
    const img = generateDiagonal(510, 510);
    const data = encodePixelFile(img, 510, 510);
    const header = parsePixelHeader(Buffer.from(data));
    expect(header.width).toBe(510);
    expect(header.height).toBe(510);
  });
});

// ==================== extractTiles on encoded files ====================

describe("extractTiles on encoded files", () => {
  it("extracts LL and detail tiles for 512x512", () => {
    const img = generateGradientH(512, 512);
    const data = encodePixelFile(img, 512, 512);
    const tiles = extractTiles(Buffer.from(data));

    // Should have LL (group -1) blocks
    expect(tiles.has(tileKey(-1, 0, 0, 0))).toBe(true);
    expect(tiles.has(tileKey(-1, 0, 0, 65536))).toBe(true);

    // Should have detail (group 0) blocks
    expect(tiles.has(tileKey(0, 0, 0, 1))).toBe(true); // LH LSB
    expect(tiles.has(tileKey(0, 0, 0, 65537))).toBe(true); // LH MSB
    expect(tiles.has(tileKey(0, 0, 0, 2))).toBe(true); // HL LSB
    expect(tiles.has(tileKey(0, 0, 0, 65538))).toBe(true); // HL MSB
    expect(tiles.has(tileKey(0, 0, 0, 3))).toBe(true); // HH LSB
    expect(tiles.has(tileKey(0, 0, 0, 65539))).toBe(true); // HH MSB
    expect(tiles.has(tileKey(0, 0, 0, 4))).toBe(true); // overflow
  });
});

// ==================== Full round-trip tests ====================

describe("encode → decode round-trip", () => {
  const ROUND_TRIP_WRAPPER = {
    photometricInterpretation: "MONOCHROME2",
    bitsStored: 16,
    windowCenter: 32768,
    windowWidth: 65536,
  } as const;

  /**
   * Compute the 8-bit pixels the display pipeline should produce from the
   * original 16-bit image, so the codec is measured against the source rather
   * than against itself.
   *   windowing (applyVoiLut): (v - 0) / 65536 * 65535
   *   to8bit:                  v / maxV * 255
   */
  function expected8bit(img: Uint16Array, width: number, height: number): Uint8Array {
    let maxWindowed = 1;
    const windowed = new Uint16Array(width * height);
    for (let i = 0; i < width * height; i++) {
      windowed[i] = Math.max(
        0,
        Math.min(65535, Math.round((img[i]! / 65536) * 65535))
      );
      if (windowed[i]! > maxWindowed) maxWindowed = windowed[i]!;
    }
    const result = new Uint8Array(width * height);
    for (let i = 0; i < width * height; i++) {
      result[i] = Math.round((windowed[i]! / maxWindowed) * 255);
    }
    return result;
  }

  function compare(
    actual: Uint8Array,
    expected: Uint8Array
  ): { maxDiff: number; exactPct: number } {
    let maxDiff = 0;
    let exact = 0;
    for (let i = 0; i < expected.length; i++) {
      const diff = Math.abs(actual[i]! - expected[i]!);
      if (diff > maxDiff) maxDiff = diff;
      if (diff === 0) exact++;
    }
    return { maxDiff, exactPct: (exact / expected.length) * 100 };
  }

  /**
   * Encode to CLO and decode straight back to a bitmap. This is the codec
   * itself — the CLOCLHAAR container, the zigzag/overflow bit packing and the
   * Haar lift/unlift — with no image codec in between, so it is exact and is
   * asserted as such.
   */
  function roundTripTest(
    img: Uint16Array,
    width: number,
    height: number
  ): { maxDiff: number; exactPct: number } {
    const pixelData = encodePixelFile(img, width, height);
    const wrapperData = encodeCloWrapper(ROUND_TRIP_WRAPPER);

    const bitmap = convertCloToBitmap(
      Buffer.from(pixelData),
      Buffer.from(wrapperData)
    );

    expect(bitmap.width).toBe(width);
    expect(bitmap.height).toBe(height);

    return compare(bitmap.pixels, expected8bit(img, width, height));
  }

  it("horizontal gradient 512x512 is lossless", () => {
    const result = roundTripTest(generateGradientH(512, 512), 512, 512);
    expect(result.maxDiff).toBe(0);
    expect(result.exactPct).toBe(100);
  }, 30000);

  it("vertical gradient 512x512 is lossless", () => {
    const result = roundTripTest(generateGradientV(512, 512), 512, 512);
    expect(result.maxDiff).toBe(0);
    expect(result.exactPct).toBe(100);
  }, 30000);

  it("checkerboard 512x512 is lossless", () => {
    const result = roundTripTest(generateCheckerboard(512, 512), 512, 512);
    expect(result.maxDiff).toBe(0);
    expect(result.exactPct).toBe(100);
  }, 30000);

  it("circle 512x512 is lossless", () => {
    const result = roundTripTest(generateCircle(512, 512), 512, 512);
    expect(result.maxDiff).toBe(0);
    expect(result.exactPct).toBe(100);
  }, 30000);

  it("diagonal 510x510 (odd subbands) is lossless", () => {
    // 510 halves to a 255x255 subband, so the subband extents are odd even
    // though the image extents are not. Note this does NOT make the even/odd
    // column split unequal — see the note below the next case — so despite the
    // name it is not the odd-extent test; "odd width and height" is.
    const result = roundTripTest(generateDiagonal(510, 510), 510, 510);
    expect(result.maxDiff).toBe(0);
    expect(result.exactPct).toBe(100);
  }, 30000);

  /**
   * The cases above are all square, even, single-level and MONOCHROME2, which
   * between them miss most of what a real radiograph exercises. Real eUnity
   * studies arrive at sizes like 1803x1345 and 2337x2259 — odd, non-square,
   * far past TILE_SIZE — and are MONOCHROME1, so the display pipeline inverts.
   * The cases below cover those shapes with synthetic content, because real
   * study files carry patient identifiers and cannot be committed.
   *
   * What an odd extent actually changes is the even/odd split in the
   * de-interleave and interleave: at an odd width `nEvenCols` is one greater
   * than `nOddCols`, where an even width keeps them equal. Every case above has
   * them equal — 510x510 included, since it halves to 255x255 exactly — so none
   * of them would notice that asymmetry being got wrong.
   *
   * The separate last-row / last-column duplication in inverseHaarLevel
   * (`outH > actualH`) is NOT reached by any of this, and is not meant to be:
   * subband extents are always `ceil(out / 2)`, so `inH * 2 >= outH` always
   * holds. Verified unreached for these cases and for real study files alike —
   * it is defensive padding for a malformed file, not part of the odd path.
   */
  it("odd width and height is lossless", () => {
    // 601x457 -> 301x229 -> 151x115: an odd extent at every level, so the
    // even/odd column and row split is unequal the whole way down.
    const result = roundTripTest(generateDiagonal(601, 457), 601, 457);
    expect(result.maxDiff).toBe(0);
    expect(result.exactPct).toBe(100);
  }, 30000);

  it("subbands wider than one tile are lossless", () => {
    // 600x600 halves to a 300x300 subband, past TILE_SIZE (256), so the encoder
    // takes its tiled branch and the decoder has to reassemble 2x2 tiles per
    // block. The single-tile cases above never touch that path.
    const result = roundTripTest(generateCircle(600, 600), 600, 600);
    expect(result.maxDiff).toBe(0);
    expect(result.exactPct).toBe(100);
  }, 30000);

  it("MONOCHROME1 inverts without losing a level", () => {
    // Real studies are MONOCHROME1. Inversion happens in to8bit, after the
    // wavelet, so the codec must still be exact end to end with it applied.
    const width = 601;
    const height = 457;
    const img = generateDiagonal(width, height);
    const pixelData = encodePixelFile(img, width, height);
    const wrapperData = encodeCloWrapper({
      ...ROUND_TRIP_WRAPPER,
      photometricInterpretation: "MONOCHROME1",
    });

    const bitmap = convertCloToBitmap(
      Buffer.from(pixelData),
      Buffer.from(wrapperData)
    );

    const expected = expected8bit(img, width, height);
    for (let i = 0; i < expected.length; i++) expected[i] = 255 - expected[i]!;

    const result = compare(bitmap.pixels, expected);
    expect(result.maxDiff).toBe(0);
    expect(result.exactPct).toBe(100);
  }, 30000);

  it("an 8-bit image with no MSB planes is lossless", () => {
    // eUnity serves a bitsStored-8 image with one byte
    // plane per subband and the overflow bits at bit 8. Noise drives detail
    // coefficients past 255, so those overflow bits carry real values; 600x600
    // takes the tiled path. The decoder used to reject these outright.
    const width = 600;
    const height = 600;
    const img = new Uint16Array(width * height);
    let seed = 1;
    for (let i = 0; i < img.length; i++) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      img[i] = seed >>> 24;
    }
    img[0] = 255; // to8bit scales by the max, so pin it for an identity mapping
    const pixelData = encodePixelFile(img, width, height, undefined, true);
    const tiles = extractTiles(Buffer.from(pixelData));
    expect([...tiles.keys()].some((k) => +k.split(",")[3]! >= 65536)).toBe(false);
    expect([...tiles.entries()].some(([k, v]) => k.endsWith(",4") && v.some((b) => b !== 0))).toBe(true);

    const wrapperData = encodeCloWrapper({ photometricInterpretation: "MONOCHROME2", bitsStored: 8 });
    const bitmap = convertCloToBitmap(Buffer.from(pixelData), Buffer.from(wrapperData));

    const result = compare(bitmap.pixels, Uint8Array.from(img));
    expect(result.maxDiff).toBe(0);
    expect(result.exactPct).toBe(100);
  }, 30000);

  it("radiograph-shaped dimensions are lossless", () => {
    // Matches the shape of a real study: large, non-square, odd height, many
    // wavelet levels and many tiles per level.
    const result = roundTripTest(generateCircle(1803, 1345), 1803, 1345);
    expect(result.maxDiff).toBe(0);
    expect(result.exactPct).toBe(100);
  }, 60000);

  /**
   * The same round-trip taken on through the JPEG exporter: decode the CLO to a
   * bitmap, then encode that bitmap.
   *
   * Tolerance is 1, not 0, and that is a property of JPEG rather than of this
   * codec: even at quality 100 libjpeg still does a DCT with quantisation, so
   * the forward/inverse transform rounds. Axis-aligned content survives it
   * exactly — a flat gradient and a 32px checkerboard aligned to the 8x8 DCT
   * grid are represented by a handful of coefficients that happen to round
   * back cleanly — while curved and diagonal edges spread energy across the
   * whole block and come back +/-1 on a few percent of pixels. The codec
   * itself is bit-exact for these same images; that is what the tests above
   * assert against convertCloToBitmap.
   */
  const JPEG_Q100_TOLERANCE = 1;

  it("survives the JPEG export path within JPEG's own rounding", async () => {
    const cases: [string, Uint16Array, number, number][] = [
      ["circle", generateCircle(512, 512), 512, 512],
      ["diag", generateDiagonal(510, 510), 510, 510],
    ];

    for (const [name, img, width, height] of cases) {
      const pixelData = encodePixelFile(img, width, height);
      const wrapperData = encodeCloWrapper(ROUND_TRIP_WRAPPER);

      const outPath = `/tmp/test_generate_clo_${name}.jpg`;
      const bitmap = convertCloToBitmap(
        Buffer.from(pixelData),
        Buffer.from(wrapperData),
      );
      await convertBitmapToJpg(bitmap, outPath);

      const { data, info } = await sharp(outPath)
        .grayscale()
        .raw()
        .toBuffer({ resolveWithObject: true });
      unlinkSync(outPath);

      expect(info.width).toBe(width);
      expect(info.height).toBe(height);

      const result = compare(new Uint8Array(data), expected8bit(img, width, height));
      expect(result.maxDiff).toBeLessThanOrEqual(JPEG_Q100_TOLERANCE);
      // The overwhelming majority of pixels still come back exact; a wavelet
      // bug would blow well past this, where JPEG rounding alone does not.
      expect(result.exactPct).toBeGreaterThan(95);
    }
  }, 30000);

  it("returns a JPEG buffer when the exporter is given no output path", async () => {
    const img = generateCheckerboard(512, 512);
    const pixelData = encodePixelFile(img, 512, 512);
    const wrapperData = encodeCloWrapper(ROUND_TRIP_WRAPPER);

    const bitmap = convertCloToBitmap(
      Buffer.from(pixelData),
      Buffer.from(wrapperData),
    );
    const result = await convertBitmapToJpg(bitmap);

    expect(Buffer.isBuffer(result)).toBe(true);
    const meta = await sharp(result).metadata();
    expect(meta.format).toBe("jpeg");
    expect(meta.width).toBe(512);
    expect(meta.height).toBe(512);
  }, 30000);
});

// ==================== The committed fixtures ====================

describe("generateTestFiles", () => {
  it("reproduces the CLO fixtures fake-mychart serves", () => {
    // The wrapper/pixel pairs under fake-mychart/src/data/clo-images/ are
    // generated by this function and committed. Nothing else would notice if
    // the encoder changed and the fixtures weren't regenerated — the server
    // would keep serving bytes no current code path produces.
    //
    // Compared after decoding rather than byte-for-byte: zlib output is
    // deterministic for a given zlib build, not across them, and a fixture
    // that decodes identically is what the assertion is actually about.
    const outDir = mkdtempSync(join(tmpdir(), "clo-fixtures-"));
    try {
      generateTestFiles(outDir);

      const committedDir = join(import.meta.dir, "../../../fake-mychart/src/data/clo-images");
      const generated = readdirSync(outDir).sort();
      expect(generated.length).toBe(10); // five patterns × (wrapper + pixel)

      for (const name of generated) {
        const fresh = readFileSync(join(outDir, name));
        const committed = readFileSync(join(committedDir, name));
        if (name.endsWith("_wrapper.clo")) {
          expect(parseWrapper(committed)).toEqual(parseWrapper(fresh));
        } else {
          // Pixel files carry no compression ambiguity — they must match exactly.
          expect(committed.equals(fresh)).toBe(true);
        }
      }
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  }, 30000);
});
