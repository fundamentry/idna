import { describe, expect, it } from 'vitest';

import { MisplacedZeroWidthNonJoinerViolation } from '#project/violation';

import { ZeroWidthNonJoinerCriterion } from './ZeroWidthNonJoinerCriterion.js';

describe('ZeroWidthNonJoinerCriterion', () => {
  const criterion = new ZeroWidthNonJoinerCriterion();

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
      ['one after a virama', '\u{915}\u{94D}\u{200C}'],
      ['one between joining letters', '\u{628}\u{200C}\u{628}'],
      [
        'one between joining letters past transparent marks',
        '\u{628}\u{64E}\u{200C}\u{64E}\u{628}',
      ],
    ])('must accept %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it.each([
      ['one between letters that do not join', 'a\u{200C}b'],
      ['one at the start', '\u{200C}\u{628}'],
      ['one at the end', '\u{628}\u{200C}'],
    ])('must refuse %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([
        new MisplacedZeroWidthNonJoinerViolation(label),
      ]);
    });
  });
});
