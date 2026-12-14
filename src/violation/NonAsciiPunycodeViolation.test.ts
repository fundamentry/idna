import { describe, expect, it } from 'vitest';

import { NonAsciiPunycodeViolation } from './NonAsciiPunycodeViolation.js';
import { PunycodeViolation } from './PunycodeViolation.js';

describe('NonAsciiPunycodeViolation', () => {
  const violation = new NonAsciiPunycodeViolation('xn--ä');

  it('must be a Punycode violation', () => {
    expect(violation).toBeInstanceOf(PunycodeViolation);
  });

  describe('toString', () => {
    it('must say that the label is not ASCII', () => {
      expect(violation.toString()).toBe(
        "the label 'xn--ä' begins with 'xn--' but contains characters other than ASCII"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('P4');
    });
  });
});
