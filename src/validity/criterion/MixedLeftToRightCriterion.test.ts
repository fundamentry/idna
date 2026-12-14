import { describe, expect, it } from 'vitest';

import { MixedLeftToRightViolation } from '#project/violation';

import { MixedLeftToRightCriterion } from './MixedLeftToRightCriterion.js';

describe('MixedLeftToRightCriterion', () => {
  const criterion = new MixedLeftToRightCriterion();

  describe('violations', () => {
    it.each([
      ['left-to-right letters, digits and hyphens', 'a1-b'],
      ['a combining mark', 'a\u{301}'],
      ['a right-to-left label', '\u{5D0}a'],
    ])('must accept %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it.each([
      ['a right-to-left letter', 'a\u{5D0}'],
      ['an Arabic-Indic digit', 'a\u{661}'],
      ['whitespace', 'a b'],
      ['explicit formatting', 'a\u{202A}'],
    ])('must refuse %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([
        new MixedLeftToRightViolation(label),
      ]);
    });
  });
});
