import { describe, expect, it } from 'vitest';

import { LengthViolation } from './LengthViolation.js';
import { OverlongDomainNameViolation } from './OverlongDomainNameViolation.js';

describe('OverlongDomainNameViolation', () => {
  const violation = new OverlongDomainNameViolation('a'.repeat(254));

  it('must be a length violation', () => {
    expect(violation).toBeInstanceOf(LengthViolation);
  });

  describe('toString', () => {
    it('must give the length and the limit', () => {
      expect(violation.toString()).toBe(
        'the domain name is 254 characters long, but at most 253 are allowed'
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('A4_1');
    });
  });
});
