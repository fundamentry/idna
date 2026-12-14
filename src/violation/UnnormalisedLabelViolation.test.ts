import { describe, expect, it } from 'vitest';

import { UnnormalisedLabelViolation } from './UnnormalisedLabelViolation.js';
import { Violation } from './Violation.js';

describe('UnnormalisedLabelViolation', () => {
  const violation = new UnnormalisedLabelViolation('u\u{0308}');

  it('must be a violation', () => {
    expect(violation).toBeInstanceOf(Violation);
  });

  describe('toString', () => {
    it('must say what is wrong with the label', () => {
      expect(violation.toString()).toBe(
        "the label 'u\u{0308}' is not in Unicode Normalization Form C"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('V1');
    });
  });
});
