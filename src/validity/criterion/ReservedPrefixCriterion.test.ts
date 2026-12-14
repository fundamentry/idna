import { describe, expect, it } from 'vitest';

import { ReservedPrefixViolation } from '#project/violation';

import { ReservedPrefixCriterion } from './ReservedPrefixCriterion.js';

describe('ReservedPrefixCriterion', () => {
  const criterion = new ReservedPrefixCriterion();

  describe('violations', () => {
    it.each(['xna', 'axn--b'])('must accept %s', label => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it('must refuse a label beginning with xn--', () => {
      expect(criterion.violations('xn--a')).toEqual([
        new ReservedPrefixViolation('xn--a'),
      ]);
    });
  });
});
