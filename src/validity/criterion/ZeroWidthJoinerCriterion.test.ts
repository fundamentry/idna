import { describe, expect, it } from 'vitest';

import { MisplacedZeroWidthJoinerViolation } from '#project/violation';

import { ZeroWidthJoinerCriterion } from './ZeroWidthJoinerCriterion.js';

describe('ZeroWidthJoinerCriterion', () => {
  const criterion = new ZeroWidthJoinerCriterion();

  describe('enabled', () => {
    it.each([true, false])(
      'must follow checkJoiners being %s',
      checkJoiners => {
        expect(
          criterion.enabled({
            checkJoiners,
            checkBidi: !checkJoiners,
            checkHyphens: !checkJoiners,
            useStd3AsciiRules: !checkJoiners,
            verifyDnsLength: !checkJoiners,
          })
        ).toBe(checkJoiners);
      }
    );
  });

  describe('violations', () => {
    it.each([
      ['a label without one', 'ab'],
      ['one after a virama', '\u{915}\u{94D}\u{200D}'],
    ])('must accept %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it.each([
      ['one between letters', 'a\u{200D}b'],
      ['one at the start', '\u{200D}a'],
    ])('must refuse %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([
        new MisplacedZeroWidthJoinerViolation(label),
      ]);
    });
  });
});
