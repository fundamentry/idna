import { describe, expect, it } from 'vitest';

import { ThirdAndFourthHyphensViolation } from '#project/violation';

import { ThirdAndFourthHyphensCriterion } from './ThirdAndFourthHyphensCriterion.js';

describe('ThirdAndFourthHyphensCriterion', () => {
  const criterion = new ThirdAndFourthHyphensCriterion();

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
    it.each(['a-b', 'a--b', 'abc--d'])('must accept %s', label => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it('must refuse hyphens in the third and fourth positions', () => {
      expect(criterion.violations('ab--c')).toEqual([
        new ThirdAndFourthHyphensViolation('ab--c'),
      ]);
    });

    it('must count positions in code points', () => {
      expect(criterion.violations('\u{1F600}a--c')).toEqual([
        new ThirdAndFourthHyphensViolation('\u{1F600}a--c'),
      ]);
    });
  });
});
