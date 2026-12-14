import { describe, expect, it } from 'vitest';

import { BidiViolation } from './BidiViolation.js';
import { MixedDigitsViolation } from './MixedDigitsViolation.js';

describe('MixedDigitsViolation', () => {
  const violation = new MixedDigitsViolation('<label>');

  it('must be a bidi violation', () => {
    expect(violation).toBeInstanceOf(BidiViolation);
  });

  describe('toString', () => {
    it('must explain rule 4', () => {
      expect(violation.toString()).toBe(
        "the label '<label>' is right-to-left but mixes European and Arabic-Indic digits"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('B4');
    });
  });
});
