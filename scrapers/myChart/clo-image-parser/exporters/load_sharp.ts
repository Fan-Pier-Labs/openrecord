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

export async function loadSharp(): Promise<typeof sharpModule> {
  return (await import("sharp")).default;
}
