import { describe, expect, it } from 'vitest';

import { BidiViolation } from './BidiViolation.js';
import { RightToLeftEndingViolation } from './RightToLeftEndingViolation.js';

describe('RightToLeftEndingViolation', () => {
  const violation = new RightToLeftEndingViolation('<label>');

  it('must be a bidi violation', () => {
    expect(violation).toBeInstanceOf(BidiViolation);
  });

  describe('toString', () => {
    it('must explain rule 3', () => {
      expect(violation.toString()).toBe(
        "the label '<label>' is right-to-left but does not end with a right-to-left letter or a digit"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('B3');
    });
  });
});
