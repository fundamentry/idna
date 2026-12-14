import { describe, expect, it } from 'vitest';

import { MixedRightToLeftViolation } from '#project/violation';

import { MixedRightToLeftCriterion } from './MixedRightToLeftCriterion.js';

describe('MixedRightToLeftCriterion', () => {
  const criterion = new MixedRightToLeftCriterion();

  describe('violations', () => {
    it.each([
      ['right-to-left letters, digits and hyphens', '\u{5D0}1-\u{628}'],
      ['a combining mark', '\u{5D0}\u{301}'],
      ['a left-to-right label', 'a\u{5D0}'],
    ])('must accept %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it.each([
      ['a left-to-right letter', '\u{5D0}a'],
      ['whitespace', '\u{5D0} \u{5D1}'],
      ['explicit formatting', '\u{5D0}\u{202A}'],
    ])('must refuse %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([
        new MixedRightToLeftViolation(label),
      ]);
    });
  });
});
