// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

// Every read the library exports comes as fetch…Raw, a getter, and processX: a processor
// exported without its processX is a read a caller can fetch but not process by name.

import { describe, expect, it } from 'bun:test';

import * as library from '../index';

describe('processX exports', () => {
  const processors = Object.keys(library).filter((name) => name.endsWith('Processor'));

  it('pairs every exported processor with a processX function', () => {
    expect(processors.length).toBeGreaterThan(40);
    const missing = processors.filter((name) => {
      const processName = `process${name[0]!.toUpperCase()}${name.slice(1, -'Processor'.length)}`;
      return typeof (library as Record<string, unknown>)[processName] !== 'function';
    });
    expect(missing).toEqual([]);
  });
});
