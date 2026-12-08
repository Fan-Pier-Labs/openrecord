// Copyright (c) Fan Pier Labs. Use of this software is governed by the LICENSE file in the project root.

import { describe, it, expect } from 'bun:test';
import { parseFakeMyChartPort } from '../fakeMyChart';

describe('mychart-cli fake-mychart --port', () => {
  it('defaults to 4000', () => {
    expect(parseFakeMyChartPort([])).toBe(4000);
  });

  it('takes the port given', () => {
    expect(parseFakeMyChartPort(['--port', '4123'])).toBe(4123);
  });

  it('refuses something that is not a port', () => {
    expect(() => parseFakeMyChartPort(['--port'])).toThrow('got nothing');
    expect(() => parseFakeMyChartPort(['--port', 'abc'])).toThrow('got abc');
    expect(() => parseFakeMyChartPort(['--port', '70000'])).toThrow();
  });
});
