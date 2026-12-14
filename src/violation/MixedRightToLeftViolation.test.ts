import { describe, expect, it } from 'vitest';

import { BidiViolation } from './BidiViolation.js';
import { MixedRightToLeftViolation } from './MixedRightToLeftViolation.js';

describe('MixedRightToLeftViolation', () => {
  const violation = new MixedRightToLeftViolation('<label>');

  it('must be a bidi violation', () => {
    expect(violation).toBeInstanceOf(BidiViolation);
  });

  describe('toString', () => {
    it('must explain rule 2', () => {
      expect(violation.toString()).toBe(
        "the label '<label>' is right-to-left but contains characters that right-to-left labels do not allow"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('B2');
    });
  });
});
