// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/**
 * A file name safe to create under any directory, from a name MyChart gave
 * us. Attachment names come straight off the record, so they can hold path
 * separators, control characters, or nothing at all; `fallback` (e.g.
 * `attachment.pdf`) names the file when nothing usable is left.
 */
export function safeFileName(name: string, fallback: string): string {
  const cleaned = name
    .replace(/[/\\:*?"<>|]+/g, '_')
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1f]+/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^[. ]+/, '')
    .trim()
    .substring(0, 120);
  return cleaned || fallback;
}

/**
 * The name a browser would save, out of `Content-Disposition: attachment;
 * filename="Visit Summary.pdf"` — extension included. Preferred over building
 * a name from whatever the API called the file, whose extension is
 * inconsistent: MyChart's `displayName` carried `.pdf` on some documents and
 * nothing on others, while the header had it every time.
 */
export function dispositionFileName(header: string): string {
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(header);
  return match ? decodeURIComponent(match[1]!.trim()) : '';
}
