import { describe, expect, it } from 'vitest';

import { HyphenViolation } from './HyphenViolation.js';
import { TrailingHyphenViolation } from './TrailingHyphenViolation.js';

describe('TrailingHyphenViolation', () => {
  const violation = new TrailingHyphenViolation('a-');

  it('must be a hyphen violation', () => {
    expect(violation).toBeInstanceOf(HyphenViolation);
  });

  describe('toString', () => {
    it('must say where the hyphen is', () => {
      expect(violation.toString()).toBe("the label 'a-' ends with a hyphen");
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('V3');
    });
  });
});
