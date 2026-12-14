import { describe, expect, it } from 'vitest';

import { UnicodeScalarValue } from '@fundamentry/scalar';

import { Table } from './Table.js';

const data = (runs: Table.Data['runs']): Table.Data => ({
  version: '18.0.0',
  names: ['none', 'some', 'more'],
  runs,
});

describe('Table', () => {
  describe('lookup', () => {
    const table = Table.of(data({ 0: 0, 0x41: 1, 0x5b: 0, 0x10fffe: 2 }));

    it.each([
      ['code point 0', 0, 'none'],
      ['the last code point before a run', 0x40, 'none'],
      ['the first code point of a run', 0x41, 'some'],
      ['a code point inside a run', 0x4d, 'some'],
      ['the last code point of a run', 0x5a, 'some'],
      ['the first code point after a run', 0x5b, 'none'],
      ['the last code point', 0x10ffff, 'more'],
    ])('must return the name of the run of %s', (_, codePoint, name) => {
      expect(table.lookup(UnicodeScalarValue.of(codePoint))).toBe(name);
    });

    it('must return the name of a table of one run', () => {
      expect(
        Table.of(data({ 0: 1 })).lookup(UnicodeScalarValue.of(0x10ffff))
      ).toBe('some');
    });
  });
});
