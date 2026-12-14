import { describe, expect, it } from 'vitest';

import { MalformedPunycodeViolation } from './MalformedPunycodeViolation.js';
import { PunycodeViolation } from './PunycodeViolation.js';

describe('MalformedPunycodeViolation', () => {
  const violation = new MalformedPunycodeViolation('xn--0');

  it('must be a Punycode violation', () => {
    expect(violation).toBeInstanceOf(PunycodeViolation);
  });

  describe('toString', () => {
    it('must say that the label is not valid Punycode', () => {
      expect(violation.toString()).toBe(
        "the label 'xn--0' is not valid Punycode"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('P4');
    });
  });
});
