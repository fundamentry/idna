import { describe, expect, it } from 'vitest';

import { BidiViolation } from './BidiViolation.js';
import { MixedLeftToRightViolation } from './MixedLeftToRightViolation.js';

describe('MixedLeftToRightViolation', () => {
  const violation = new MixedLeftToRightViolation('<label>');

  it('must be a bidi violation', () => {
    expect(violation).toBeInstanceOf(BidiViolation);
  });

  describe('toString', () => {
    it('must explain rule 5', () => {
      expect(violation.toString()).toBe(
        "the label '<label>' is left-to-right but contains characters that left-to-right labels do not allow"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('B5');
    });
  });
});
