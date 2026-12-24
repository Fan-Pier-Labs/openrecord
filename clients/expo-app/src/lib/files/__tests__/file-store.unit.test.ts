// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

/// <reference types="bun" />
import { afterAll, beforeEach, describe, expect, it, mock } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";

// The native modules need a device, so expo-file-system is a thin layer over a
// temp folder and both share sheets only record what they were handed.
const cache = mkdtempSync(join(tmpdir(), "openrecord-file-store-"));

class Entry {
  path: string;
  constructor(...parts: (string | Entry)[]) {
    this.path = join(...parts.map((p) => (typeof p === "string" ? p : p.path)));
  }
  get exists() { return existsSync(this.path); }
  get name() { return basename(this.path); }
  get uri() { return pathToFileURL(this.path).href; }
  delete() { rmSync(this.path, { recursive: true }); }
}
class File extends Entry {
  create() { writeFileSync(this.path, ""); }
  writeSync(content: string | Uint8Array) { writeFileSync(this.path, content); }
}
class Directory extends Entry {
  create() { mkdirSync(this.path, { recursive: true }); }
  list() { return readdirSync(this.path).map((name) => new File(this, name)); }
}

const Platform = { OS: "ios" };
const share = mock((_content: { url: string; title: string }) => Promise.resolve());
const shareAsync = mock((_uri: string) => Promise.resolve());

await mock.module("react-native", () => ({ Platform, Share: { share } }));
await mock.module("expo-file-system", () => ({ File, Directory, Paths: { cache } }));
await mock.module("expo-sharing", () => ({ shareAsync }));

const { deleteAllFiles, getFile, putFile, shareFile } = await import("../file-store");

beforeEach(() => {
  share.mockClear();
  shareAsync.mockClear();
});
afterAll(() => rmSync(cache, { recursive: true, force: true }));

describe("shareFile", () => {
  it("hands Android's share sheet the file itself", async () => {
    Platform.OS = "android";
    const id = putFile("a,b\n1,2\n", "lab history.csv");
    await shareFile(id);
    expect(shareAsync.mock.calls).toEqual([[getFile(id)!.uri]]);
    expect(share).not.toHaveBeenCalled();
  });

  it("keeps React Native's share sheet on iOS", async () => {
    Platform.OS = "ios";
    const id = putFile("a,b\n1,2\n", "lab history.csv");
    await shareFile(id);
    expect(share.mock.calls).toEqual([[{ url: getFile(id)!.uri, title: "lab history.csv" }]]);
    expect(shareAsync).not.toHaveBeenCalled();
  });

  it("shares nothing once the files are deleted", async () => {
    Platform.OS = "android";
    const id = putFile("x", "gone.txt");
    deleteAllFiles();
    await shareFile(id);
    expect(getFile(id)).toBeUndefined();
    expect(shareAsync).not.toHaveBeenCalled();
  });
});
