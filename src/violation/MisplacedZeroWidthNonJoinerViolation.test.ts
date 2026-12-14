import { describe, expect, it } from 'vitest';

import { UnicodeScalarValue } from '@fundamentry/scalar';

import { JoinerViolation } from './JoinerViolation.js';
import { MisplacedZeroWidthNonJoinerViolation } from './MisplacedZeroWidthNonJoinerViolation.js';

describe('MisplacedZeroWidthNonJoinerViolation', () => {
  const violation = new MisplacedZeroWidthNonJoinerViolation('a\u{200C}b');

  it('must be a joiner violation', () => {
    expect(violation).toBeInstanceOf(JoinerViolation);
  });

  describe('codePoint', () => {
    it('must return ZERO WIDTH NON-JOINER', () => {
      expect(violation.codePoint()).toEqual(UnicodeScalarValue.of(0x200c));
    });
  });

  describe('toString', () => {
    it('must name the non-joiner', () => {
      expect(violation.toString()).toBe(
        "the label 'a\u{200C}b' contains a zero width non-joiner (U+200C) that neither follows a virama nor stands between joining letters"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('C1');
    });
  });
});
