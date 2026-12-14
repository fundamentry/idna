import { describe, expect, it } from 'vitest';

import { UnicodeScalarValue } from '@fundamentry/scalar';

import { JoinerViolation } from './JoinerViolation.js';
import { MisplacedZeroWidthJoinerViolation } from './MisplacedZeroWidthJoinerViolation.js';

describe('MisplacedZeroWidthJoinerViolation', () => {
  const violation = new MisplacedZeroWidthJoinerViolation('a\u{200D}b');

  it('must be a joiner violation', () => {
    expect(violation).toBeInstanceOf(JoinerViolation);
  });

  describe('codePoint', () => {
    it('must return ZERO WIDTH JOINER', () => {
      expect(violation.codePoint()).toEqual(UnicodeScalarValue.of(0x200d));
    });
  });

  describe('toString', () => {
    it('must name the joiner', () => {
      expect(violation.toString()).toBe(
        "the label 'a\u{200D}b' contains a zero width joiner (U+200D) that does not follow a virama"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('C2');
    });
  });
});
