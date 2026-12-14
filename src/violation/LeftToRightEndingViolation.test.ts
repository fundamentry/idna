import { describe, expect, it } from 'vitest';

import { BidiViolation } from './BidiViolation.js';
import { LeftToRightEndingViolation } from './LeftToRightEndingViolation.js';

describe('LeftToRightEndingViolation', () => {
  const violation = new LeftToRightEndingViolation('<label>');

  it('must be a bidi violation', () => {
    expect(violation).toBeInstanceOf(BidiViolation);
  });

  describe('toString', () => {
    it('must explain rule 6', () => {
      expect(violation.toString()).toBe(
        "the label '<label>' is left-to-right but does not end with a left-to-right letter or a European digit"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('B6');
    });
  });
});
