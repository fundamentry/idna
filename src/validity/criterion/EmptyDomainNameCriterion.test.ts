import { describe, expect, it } from 'vitest';

import { EmptyDomainNameViolation } from '#project/violation';

import { EmptyDomainNameCriterion } from './EmptyDomainNameCriterion.js';

describe('EmptyDomainNameCriterion', () => {
  const criterion = new EmptyDomainNameCriterion();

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
    it.each(['a', 'a.'])('must accept %s', text => {
      expect(criterion.violations(text)).toEqual([]);
    });

    it.each([
      ['an empty domain name', ''],
      ['the root label alone', '.'],
    ])('must refuse %s', (_, text) => {
      expect(criterion.violations(text)).toEqual([
        new EmptyDomainNameViolation(),
      ]);
    });
  });
});
