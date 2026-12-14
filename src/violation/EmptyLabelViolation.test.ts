import { describe, expect, it } from 'vitest';

import { EmptyLabelViolation } from './EmptyLabelViolation.js';
import { LengthViolation } from './LengthViolation.js';

describe('EmptyLabelViolation', () => {
  const violation = new EmptyLabelViolation();

  it('must be a length violation', () => {
    expect(violation).toBeInstanceOf(LengthViolation);
  });

  describe('toString', () => {
    it('must say that the label is empty', () => {
      expect(violation.toString()).toBe('a label is empty');
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('A4_2');
    });
  });
});
