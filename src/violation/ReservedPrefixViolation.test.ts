import { describe, expect, it } from 'vitest';

import { ReservedPrefixViolation } from './ReservedPrefixViolation.js';
import { Violation } from './Violation.js';

describe('ReservedPrefixViolation', () => {
  const violation = new ReservedPrefixViolation('xn--a-ecp');

  it('must be a violation', () => {
    expect(violation).toBeInstanceOf(Violation);
  });

  describe('toString', () => {
    it('must say what is wrong with the label', () => {
      expect(violation.toString()).toBe(
        "the label 'xn--a-ecp' begins with 'xn--', which is reserved for Punycode labels"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('V4');
    });
  });
});
