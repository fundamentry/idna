import { describe, expect, it } from 'vitest';

import { UnicodeScalarValue } from '@fundamentry/scalar';

import { LeadingMarkViolation } from './LeadingMarkViolation.js';
import { Violation } from './Violation.js';

describe('LeadingMarkViolation', () => {
  const violation = new LeadingMarkViolation(
    '\u{0301}a',
    UnicodeScalarValue.of(0x301)
  );

  it('must be a violation', () => {
    expect(violation).toBeInstanceOf(Violation);
  });

  describe('codePoint', () => {
    it('must return the combining mark', () => {
      expect(violation.codePoint()).toEqual(UnicodeScalarValue.of(0x301));
    });
  });

  describe('toString', () => {
    it('must name the combining mark', () => {
      expect(violation.toString()).toBe(
        "the label '\u{0301}a' begins with a combining mark (U+0301)"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('V6');
    });
  });
});
