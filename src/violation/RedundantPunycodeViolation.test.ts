import { describe, expect, it } from 'vitest';

import { PunycodeViolation } from './PunycodeViolation.js';
import { RedundantPunycodeViolation } from './RedundantPunycodeViolation.js';

describe('RedundantPunycodeViolation', () => {
  const violation = new RedundantPunycodeViolation('abc');

  it('must be a Punycode violation', () => {
    expect(violation).toBeInstanceOf(PunycodeViolation);
  });

  describe('toString', () => {
    it('must say that the label needs no encoding', () => {
      expect(violation.toString()).toBe(
        "the label 'abc' is ASCII, so it must not be encoded in Punycode"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('P4');
    });
  });
});
