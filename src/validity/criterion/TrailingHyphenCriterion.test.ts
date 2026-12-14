import { describe, expect, it } from 'vitest';

import { TrailingHyphenViolation } from '#project/violation';

import { TrailingHyphenCriterion } from './TrailingHyphenCriterion.js';

describe('TrailingHyphenCriterion', () => {
  const criterion = new TrailingHyphenCriterion();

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
    it.each(['a-b', '-a'])('must accept %s', label => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it('must refuse a trailing hyphen', () => {
      expect(criterion.violations('a-')).toEqual([
        new TrailingHyphenViolation('a-'),
      ]);
    });
  });
});
