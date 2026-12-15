// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import jpegJs from 'jpeg-js';
import { convertCloToBitmap, type Bitmap } from './clo_to_bitmap';

/** One image of a downloaded study: a CLO pixel/wrapper pair, or a JPEG the viewer rendered. */
export interface StudyImageBytes {
  pixelData?: Uint8Array | undefined;
  wrapperData?: Uint8Array | undefined;
  jpegData?: Uint8Array | undefined;
}

export function hasStudyImage(image: StudyImageBytes): boolean {
  return (image.pixelData?.length ?? 0) > 0 || (image.jpegData?.length ?? 0) > 0;
}

/**
 * The 8-bit grayscale bitmap every client encodes from, whichever form the
 * image came in. A viewer JPEG is reduced to luma: the bitmap is grayscale
 * because the CLO path is, and the viewer renders radiographs gray anyway.
 */
export function studyImageToBitmap(image: StudyImageBytes): Bitmap {
  if (image.jpegData && image.jpegData.length > 0) {
    const decoded = jpegJs.decode(image.jpegData, { useTArray: true, formatAsRGBA: true });
    const pixels = new Uint8Array(decoded.width * decoded.height);
    for (let i = 0; i < pixels.length; i++) {
      const o = i * 4;
      pixels[i] = Math.round(0.299 * decoded.data[o]! + 0.587 * decoded.data[o + 1]! + 0.114 * decoded.data[o + 2]!);
    }
    return { pixels, width: decoded.width, height: decoded.height };
  }
  if (!image.pixelData || image.pixelData.length === 0) throw new Error('The image carries no pixel data.');
  return convertCloToBitmap(Buffer.from(image.pixelData), image.wrapperData ? Buffer.from(image.wrapperData) : undefined);
}
