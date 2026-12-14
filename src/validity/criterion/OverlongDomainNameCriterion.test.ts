import { describe, expect, it } from 'vitest';

import { OverlongDomainNameViolation } from '#project/violation';

import { OverlongDomainNameCriterion } from './OverlongDomainNameCriterion.js';

describe('OverlongDomainNameCriterion', () => {
  const criterion = new OverlongDomainNameCriterion();

  describe('enabled', () => {
    it.each([true, false])(
      'must follow verifyDnsLength being %s',
      verifyDnsLength => {
        expect(
          criterion.enabled({
            verifyDnsLength,
            checkBidi: !verifyDnsLength,
            checkHyphens: !verifyDnsLength,
            checkJoiners: !verifyDnsLength,
            useStd3AsciiRules: !verifyDnsLength,
          })
        ).toBe(verifyDnsLength);
      }
    );
  });

  describe('violations', () => {
    const longest = `${'a.'.repeat(126)}a`;
    const overlong = `${longest}a`;

    it('must accept a domain name of 253 characters', () => {
      expect(criterion.violations(longest)).toEqual([]);
    });

    it('must not count the dot of the root label', () => {
      expect(criterion.violations(`${longest}.`)).toEqual([]);
    });

    it('must refuse a domain name of 254 characters', () => {
      expect(criterion.violations(overlong)).toEqual([
        new OverlongDomainNameViolation(overlong),
      ]);
    });
  });
});
