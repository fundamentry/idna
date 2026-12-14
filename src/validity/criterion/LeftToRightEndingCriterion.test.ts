import { describe, expect, it } from 'vitest';

import { LeftToRightEndingViolation } from '#project/violation';

import { LeftToRightEndingCriterion } from './LeftToRightEndingCriterion.js';

describe('LeftToRightEndingCriterion', () => {
  const criterion = new LeftToRightEndingCriterion();

  describe('violations', () => {
    it.each([
      ['a letter at the end', 'ab'],
      ['a digit at the end', 'a1'],
      ['nonspacing marks after the end', 'a\u{301}'],
      ['a right-to-left label', '\u{5D0}-'],
    ])('must accept %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it.each([
      ['a hyphen at the end', 'a-'],
      ['a hyphen before nonspacing marks', 'a-\u{301}'],
    ])('must refuse %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([
        new LeftToRightEndingViolation(label),
      ]);
    });
  });
});
