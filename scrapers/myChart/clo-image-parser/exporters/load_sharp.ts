// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * Load `sharp` on the first conversion rather than at module load.
 *
 * `sharp` is a native module with per-platform prebuilt binaries. The library
 * entry point re-exports every exporter in this directory, so a static import
 * here made every consumer load the binary just by importing the package —
 * including the many that only read chart text and never convert an image, and
 * including containers where the build and runtime platforms disagree and the
 * load throws. Behind a dynamic import, both the cost and that failure land on
 * the imaging path, where a caller asked for it.
 *
 * `import()` is memoised by the module system, so repeat calls are free.
 */

import type sharpModule from "sharp";
import { DetailedError } from "../../../../shared/detailedError";

/**
 * `sharp` is an optional dependency, so it can be absent (a `--omit=optional`
 * install) or present but unloadable (a platform mismatch). Either way the
 * caller needs to hear what to install and what still works without it, not
 * libvips' own wording.
 */
export function sharpUnavailable(cause: unknown): DetailedError {
  const reason = cause instanceof Error ? cause.message.split("\n")[0] : String(cause);
  return new DetailedError(
    "sharp is unavailable, so this image format cannot be encoded",
    `Encoding to PNG, JPEG, WebP, TIFF or AVIF needs the optional "sharp" dependency, which ` +
      `could not be loaded: ${reason}\n\n` +
      `Install it with "npm install sharp" (see https://sharp.pixelplumbing.com/install for ` +
      `platforms whose prebuilt binaries need extra steps). Decoding a CLO image and ` +
      `convertCloToJpgPureJs / convertBitmapToJpgPureJs need no native module and work without it.`,
  );
}

export async function loadSharp(): Promise<typeof sharpModule> {
  try {
    return (await import("sharp")).default;
  } catch (err) {
    throw sharpUnavailable(err);
  }
}

/**
 * Load `sharp`, or `null` if it cannot be loaded here — for a caller that has a
 * pure-JS path to fall back to and wants to choose up front rather than catch.
 *
 * There is no side-effect-free way to ask: "installed" and "loads on this
 * platform" are different questions, and the second — the container case this
 * module exists for — is only answered by loading it. So this loads, and is
 * named for it. Call it once before a loop, not per image.
 *
 * Deliberately not a try/catch around the encode itself: that would also
 * swallow a genuine encode failure on a machine where sharp works fine.
 */
export async function tryLoadSharp(): Promise<typeof sharpModule | null> {
  try {
    return await loadSharp();
  } catch {
    return null;
  }
}
