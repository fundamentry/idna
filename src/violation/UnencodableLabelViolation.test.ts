import { describe, expect, it } from 'vitest';

import { PunycodeViolation } from './PunycodeViolation.js';
import { UnencodableLabelViolation } from './UnencodableLabelViolation.js';

describe('UnencodableLabelViolation', () => {
  const violation = new UnencodableLabelViolation('a\u{D800}b');

  it('must be a Punycode violation', () => {
    expect(violation).toBeInstanceOf(PunycodeViolation);
  });

  describe('toString', () => {
    it('must say that the label cannot be encoded', () => {
      expect(violation.toString()).toBe(
        "the label 'a\u{D800}b' cannot be converted to Punycode"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('A3');
    });
  });
});
