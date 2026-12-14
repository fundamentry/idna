import { describe, expect, it } from 'vitest';

import { LeadingHyphenViolation } from '#project/violation';

import { LeadingHyphenCriterion } from './LeadingHyphenCriterion.js';

describe('LeadingHyphenCriterion', () => {
  const criterion = new LeadingHyphenCriterion();

  describe('enabled', () => {
    it.each([true, false])(
      'must follow checkHyphens being %s',
      checkHyphens => {
        expect(
          criterion.enabled({
            checkBidi: !checkHyphens,
            checkHyphens,
            checkJoiners: !checkHyphens,
            useStd3AsciiRules: !checkHyphens,
            verifyDnsLength: !checkHyphens,
          })
        ).toBe(checkHyphens);
      }
    );
  });

  describe('violations', () => {
    it.each(['a-b', 'a-'])('must accept %s', label => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it('must refuse a leading hyphen', () => {
      expect(criterion.violations('-a')).toEqual([
        new LeadingHyphenViolation('-a'),
      ]);
    });
  });
});
