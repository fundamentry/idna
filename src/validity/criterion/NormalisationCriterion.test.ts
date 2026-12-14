import { describe, expect, it } from 'vitest';

import { UnnormalisedLabelViolation } from '#project/violation';

import { NormalisationCriterion } from './NormalisationCriterion.js';

describe('NormalisationCriterion', () => {
  const criterion = new NormalisationCriterion();

  describe('violations', () => {
    it('must accept a label in Normalization Form C', () => {
      expect(criterion.violations('\u{E1}')).toEqual([]);
    });

    it('must refuse a decomposed label', () => {
      expect(criterion.violations('a\u{301}')).toEqual([
        new UnnormalisedLabelViolation('a\u{301}'),
      ]);
    });
  });
});
