import { describe, expect, it } from 'vitest';

import { EmptyDomainNameViolation } from './EmptyDomainNameViolation.js';
import { LengthViolation } from './LengthViolation.js';

describe('EmptyDomainNameViolation', () => {
  const violation = new EmptyDomainNameViolation();

  it('must be a length violation', () => {
    expect(violation).toBeInstanceOf(LengthViolation);
  });

  describe('toString', () => {
    it('must say that the domain name is empty', () => {
      expect(violation.toString()).toBe('the domain name is empty');
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('A4_1');
    });
  });
});
