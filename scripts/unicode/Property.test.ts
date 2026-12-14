import { describe, expect, it } from 'vitest';

import { Property } from './Property.ts';
import { UnicodeVersion } from './UnicodeVersion.ts';

const covered = (names: readonly string[], value: string): Property => {
  const property = Property.of(names);

  property.assign(0, 0x10ffff, value);

  return property;
};

const written = (property: Property): unknown =>
  JSON.parse(property.json(UnicodeVersion.of('18.0.0')));

describe('Property', () => {
  describe('of', () => {
    it('must name a repeated value once', () => {
      expect(written(covered(['a', 'b', 'a'], 'a'))).toMatchObject({
        names: ['a', 'b'],
      });
    });
  });

  describe('alias', () => {
    it('must assign the named value for an alias', () => {
      const property = covered(['a', 'b'], 'a');

      property.alias('b', ['Bee', 'B']);
      property.assign(0x41, 0x41, 'Bee');
      property.assign(0x42, 0x42, 'B');

      expect(written(property)).toMatchObject({
        names: ['a', 'b'],
        runs: { 0: 0, 0x41: 1, 0x43: 0 },
      });
    });

    it('must throw for a name it does not have', () => {
      expect(() => Property.of(['a']).alias('b', ['Bee'])).toThrow(
        'Unknown property value: b'
      );
    });
  });

  describe('assign', () => {
    it('must give the value to every code point from first to last', () => {
      const property = covered(['a', 'b'], 'a');

      property.assign(0x41, 0x5a, 'b');

      expect(written(property)).toMatchObject({
        runs: { 0: 0, 0x41: 1, 0x5b: 0 },
      });
    });

    it('must give the value to one code point when first is last', () => {
      const property = covered(['a', 'b'], 'a');

      property.assign(0x10ffff, 0x10ffff, 'b');

      expect(written(property)).toMatchObject({
        runs: { 0: 0, 0x10ffff: 1 },
      });
    });

    it('must override an earlier assignment where they overlap', () => {
      const property = covered(['a', 'b', 'c'], 'a');

      property.assign(0x10, 0x2f, 'b');
      property.assign(0x20, 0x3f, 'c');

      expect(written(property)).toMatchObject({
        runs: { 0: 0, 0x10: 1, 0x20: 2, 0x40: 0 },
      });
    });

    it('must merge neighbouring assignments of one value', () => {
      const property = covered(['a', 'b'], 'a');

      property.assign(0x10, 0x1f, 'b');
      property.assign(0x20, 0x2f, 'b');

      expect(written(property)).toMatchObject({
        runs: { 0: 0, 0x10: 1, 0x30: 0 },
      });
    });

    it('must throw for a value it has no name for', () => {
      expect(() => Property.of(['a']).assign(0x41, 0x41, 'b')).toThrow(
        'Unknown property value: b'
      );
    });
  });

  describe('json', () => {
    it('must write one run when one value covers every code point', () => {
      expect(covered(['a', 'b'], 'b').json(UnicodeVersion.of('18.0.0'))).toBe(
        [
          '{',
          '  "version": "18.0.0",',
          '  "names": [',
          '    "a",',
          '    "b"',
          '  ],',
          '  "runs": {',
          '    "0": 1',
          '  }',
          '}',
          '',
        ].join('\n')
      );
    });

    it('must write names as they are', () => {
      const names = ['\u{DF}', '\u{1F600}', '\u{627}', '\t'];

      expect(written(covered(names, '\t'))).toMatchObject({ names });
    });

    it('must throw for the first code point that has no value', () => {
      const property = Property.of(['a']);

      property.assign(0, 0x40, 'a');
      property.assign(0x42, 0x10ffff, 'a');

      expect(() => property.json(UnicodeVersion.of('18.0.0'))).toThrow(
        'Unassigned code point: U+0041'
      );
    });
  });
});
