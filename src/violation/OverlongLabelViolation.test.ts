import { describe, expect, it } from 'vitest';

import { LengthViolation } from './LengthViolation.js';
import { OverlongLabelViolation } from './OverlongLabelViolation.js';

describe('OverlongLabelViolation', () => {
  const violation = new OverlongLabelViolation('a'.repeat(64));

  it('must be a length violation', () => {
    expect(violation).toBeInstanceOf(LengthViolation);
  });

  describe('toString', () => {
    it('must give the length and the limit', () => {
      expect(violation.toString()).toBe(
        `the label '${'a'.repeat(64)}' is 64 characters long, but at most 63 are allowed`
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('A4_2');
    });
  });
});
