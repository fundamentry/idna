import { describe, expect, it } from 'vitest';

import { OverlongLabelViolation } from '#project/violation';

import { OverlongLabelCriterion } from './OverlongLabelCriterion.js';

describe('OverlongLabelCriterion', () => {
  const criterion = new OverlongLabelCriterion();

  describe('enabled', () => {
    it.each([true, false])(
      'must follow verifyDnsLength being %s',
      verifyDnsLength => {
        expect(
          criterion.enabled({
            verifyDnsLength,
            checkBidi: !verifyDnsLength,
            checkHyphens: !verifyDnsLength,
            checkJoiners: !verifyDnsLength,
            useStd3AsciiRules: !verifyDnsLength,
          })
        ).toBe(verifyDnsLength);
      }
    );
  });

  describe('violations', () => {
    it('must accept a label of 63 characters', () => {
      expect(criterion.violations(`${'a'.repeat(63)}.b`)).toEqual([]);
    });

    it('must refuse a label of 64 characters', () => {
      const label = 'a'.repeat(64);

      expect(criterion.violations(`${label}.b`)).toEqual([
        new OverlongLabelViolation(label),
      ]);
    });
  });
});
