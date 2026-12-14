import { describe, expect, it } from 'vitest';

import { HyphenViolation } from './HyphenViolation.js';
import { ThirdAndFourthHyphensViolation } from './ThirdAndFourthHyphensViolation.js';

describe('ThirdAndFourthHyphensViolation', () => {
  const violation = new ThirdAndFourthHyphensViolation('ab--c');

  it('must be a hyphen violation', () => {
    expect(violation).toBeInstanceOf(HyphenViolation);
  });

  describe('toString', () => {
    it('must say where the hyphen is', () => {
      expect(violation.toString()).toBe(
        "the label 'ab--c' has hyphens in the third and fourth positions"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('V2');
    });
  });
});
