import { describe, expect, it } from 'vitest';

import { UnicodeScalarValue } from '@fundamentry/scalar';

import { Character } from './Character.js';
import bidiClasses from './data/bidi-classes.json' with { type: 'json' };
import joiningTypes from './data/joining-types.json' with { type: 'json' };
import marks from './data/marks.json' with { type: 'json' };
import replacements from './data/replacements.json' with { type: 'json' };
import statuses from './data/statuses.json' with { type: 'json' };
import viramas from './data/viramas.json' with { type: 'json' };

const character = (codePoint: number): Character =>
  Character.of(UnicodeScalarValue.of(codePoint));

describe('Character', () => {
  it('must take every table from one Unicode version', () => {
    expect(
      new Set(
        [statuses, replacements, bidiClasses, joiningTypes, marks, viramas].map(
          table => table.version
        )
      ).size
    ).toBe(1);
  });

  describe('of', () => {
    it('must hold the code point of the character', () => {
      expect(character(0x1f600).codePoint()).toEqual(
        UnicodeScalarValue.of(0x1f600)
      );
    });
  });

  describe('all', () => {
    it('must split a string into its characters, leaving out unpaired surrogates', () => {
      expect(Character.all('a\u{D800}b\u{1F600}').map(String)).toEqual([
        'a',
        'b',
        '\u{1F600}',
      ]);
    });
  });

  describe('status', () => {
    it.each([
      [0x61, 'valid'],
      [0xad, 'ignored'],
      [0x41, 'mapped'],
      [0xdf, 'deviation'],
      [0xfffd, 'disallowed'],
    ])('must return the IDNA status of U+%s', (codePoint, status) => {
      expect(character(codePoint).status()).toBe(status);
    });
  });

  describe('replacement', () => {
    it.each([
      [0x41, 'a'],
      [0xdf, 'ss'],
      [0x61, ''],
    ])('must return the IDNA replacement of U+%s', (codePoint, replacement) => {
      expect(character(codePoint).replacement()).toBe(replacement);
    });
  });

  describe('mapped', () => {
    it.each([
      ['replace a mapped character', 0x41, 'a'],
      ['remove an ignored character', 0xad, ''],
      ['keep a deviation character', 0xdf, '\u{DF}'],
      ['keep a valid character', 0x61, 'a'],
      ['keep a disallowed character', 0xfffd, '\u{FFFD}'],
    ])('must %s', (_, codePoint, mapped) => {
      expect(character(codePoint).mapped()).toBe(mapped);
    });
  });

  describe('isDeviation', () => {
    it.each([
      [0xdf, true],
      [0x61, false],
    ])('must answer for U+%s', (codePoint, expected) => {
      expect(character(codePoint).isDeviation()).toBe(expected);
    });
  });

  describe('isAllowed', () => {
    it.each([
      [0x61, true],
      [0xdf, true],
      [0x41, false],
      [0xfffd, false],
    ])('must answer for U+%s', (codePoint, expected) => {
      expect(character(codePoint).isAllowed()).toBe(expected);
    });
  });

  describe('bidiClass', () => {
    it.each([
      [0x61, 'L'],
      [0x5d0, 'R'],
      [0x627, 'AL'],
      [0x30, 'EN'],
      [0x660, 'AN'],
      [0x301, 'NSM'],
    ])(
      'must return the bidirectional class of U+%s',
      (codePoint, bidiClass) => {
        expect(character(codePoint).bidiClass()).toBe(bidiClass);
      }
    );
  });

  describe('joiningType', () => {
    it.each([
      [0x61, 'U'],
      [0x640, 'C'],
      [0x628, 'D'],
      [0x627, 'R'],
      [0x301, 'T'],
    ])('must return the joining type of U+%s', (codePoint, joiningType) => {
      expect(character(codePoint).joiningType()).toBe(joiningType);
    });
  });

  describe.each([
    ['isLeftToRight', 0x61, 0x5d0],
    ['isStronglyRightToLeft', 0x5d0, 0x61],
    ['isStronglyRightToLeft', 0x627, 0x30],
    ['isEuropeanNumber', 0x30, 0x660],
    ['isArabicNumber', 0x660, 0x30],
    ['isNonspacingMark', 0x301, 0x61],
    ['isWhitespaceOrSeparator', 0x20, 0x61],
    ['isExplicitFormatting', 0x202e, 0x61],
    ['isTransparent', 0x301, 0x628],
    ['joinsFollowing', 0x628, 0x627],
    ['joinsPreceding', 0x627, 0x61],
    ['isMark', 0x301, 0x61],
    ['isVirama', 0x94d, 0x301],
  ] as const)('%s', (method, yes, no) => {
    it(`must hold for U+${yes.toString(16)}`, () => {
      expect(character(yes)[method]()).toBe(true);
    });

    it(`must not hold for U+${no.toString(16)}`, () => {
      expect(character(no)[method]()).toBe(false);
    });
  });

  describe('toString', () => {
    it('must return the character', () => {
      expect(character(0x1f600).toString()).toBe('\u{1F600}');
    });
  });

  describe('[Symbol.toPrimitive]', () => {
    it('must return the character', () => {
      expect(character(0x61)[Symbol.toPrimitive]()).toBe('a');
    });
  });
});
