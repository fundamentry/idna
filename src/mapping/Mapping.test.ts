import { describe, expect, it } from 'vitest';

import { Mapping } from './Mapping.js';

describe('Mapping', () => {
  describe('map', () => {
    it.each([
      ['keep a valid character', 'a', 'a'],
      ['drop an ignored character', 'a\u{AD}b', 'ab'],
      ['replace a mapped character', 'A\u{3002}', 'a.'],
      ['keep a deviation character', 'fa\u{DF}', 'fa\u{DF}'],
      ['map capital sharp s to the deviation character', '\u{1E9E}', '\u{DF}'],
      ['keep a disallowed character', '\u{FFFD}', '\u{FFFD}'],
      ['keep an unpaired surrogate', 'a\u{D800}', 'a\u{D800}'],
    ])('must %s', (_, input, expected) => {
      expect(new Mapping().map(input)).toBe(expected);
    });
  });
});
