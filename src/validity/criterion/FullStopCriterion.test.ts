import { describe, expect, it } from 'vitest';

import { FullStopInLabelViolation } from '#project/violation';

import { FullStopCriterion } from './FullStopCriterion.js';

describe('FullStopCriterion', () => {
  const criterion = new FullStopCriterion();

  describe('violations', () => {
    it('must accept a label without a full stop', () => {
      expect(criterion.violations('ab')).toEqual([]);
    });

    it('must refuse a full stop', () => {
      expect(criterion.violations('a.b')).toEqual([
        new FullStopInLabelViolation('a.b'),
      ]);
    });
  });
});
