import { describe, expect, it } from 'vitest';

import { TransitionalMapping } from './TransitionalMapping.js';

describe('TransitionalMapping', () => {
  describe('map', () => {
    it.each([
      ['replace a deviation character', 'fa\u{DF}', 'fass'],
      ['map capital sharp s to ss', '\u{1E9E}', 'ss'],
      ['replace any other mapped character', 'A', 'a'],
    ])('must %s', (_, input, expected) => {
      expect(new TransitionalMapping().map(input)).toBe(expected);
    });
  });
});
