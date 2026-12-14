import { describe, expect, it } from 'vitest';

import { UnicodeScalarValue } from '@fundamentry/scalar';

import { CharacterViolation } from './CharacterViolation.js';
import { DisallowedCharacterViolation } from './DisallowedCharacterViolation.js';

describe('DisallowedCharacterViolation', () => {
  const violation = new DisallowedCharacterViolation(
    'a\u{2665}b',
    UnicodeScalarValue.of(0x2665)
  );

  it('must be a character violation', () => {
    expect(violation).toBeInstanceOf(CharacterViolation);
  });

  describe('codePoint', () => {
    it('must return the disallowed code point', () => {
      expect(violation.codePoint()).toEqual(UnicodeScalarValue.of(0x2665));
    });
  });

  describe('toString', () => {
    it.each([
      ['a letter', 0xdf, "'\u{DF}' (U+00DF)"],
      ['a symbol', 0x2665, "'\u{2665}' (U+2665)"],
      ['a character beyond the BMP', 0x1f600, "'\u{1F600}' (U+1F600)"],
      ['a combining mark', 0x301, 'U+0301'],
      ['a format character', 0x200b, 'U+200B'],
    ])('must write %s legibly', (_, codePoint, written) => {
      expect(
        new DisallowedCharacterViolation(
          'a',
          UnicodeScalarValue.of(codePoint)
        ).toString()
      ).toBe(
        `the label 'a' contains ${written}, which is not allowed in domain names`
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('V7');
    });
  });
});
