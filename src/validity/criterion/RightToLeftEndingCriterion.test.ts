import { describe, expect, it } from 'vitest';

import { RightToLeftEndingViolation } from '#project/violation';

import { RightToLeftEndingCriterion } from './RightToLeftEndingCriterion.js';

describe('RightToLeftEndingCriterion', () => {
  const criterion = new RightToLeftEndingCriterion();

  describe('violations', () => {
    it.each([
      ['a right-to-left letter at the end', '\u{5D0}\u{5D1}'],
      ['a European digit at the end', '\u{5D0}1'],
      ['an Arabic-Indic digit at the end', '\u{628}\u{661}'],
      ['nonspacing marks after the end', '\u{5D0}\u{5D1}\u{301}'],
      ['a left-to-right label', 'a-'],
    ])('must accept %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it.each([
      ['a hyphen at the end', '\u{5D0}-'],
      ['a hyphen before nonspacing marks', '\u{5D0}-\u{301}'],
    ])('must refuse %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([
        new RightToLeftEndingViolation(label),
      ]);
    });
  });
});
