import { describe, expect, it } from 'vitest';

import { UndeterminedDirectionViolation } from '#project/violation';

import { UndeterminedDirectionCriterion } from './UndeterminedDirectionCriterion.js';

describe('UndeterminedDirectionCriterion', () => {
  const criterion = new UndeterminedDirectionCriterion();

  describe('violations', () => {
    it.each([
      ['a label starting left-to-right', 'a1'],
      ['a label starting with Hebrew', '\u{5D0}1'],
      ['a label starting with Arabic', '\u{628}1'],
      ['an empty label', ''],
    ])('must accept %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it.each([
      ['a label starting with a digit', '1a'],
      ['a label starting with a hyphen', '-a'],
    ])('must refuse %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([
        new UndeterminedDirectionViolation(label),
      ]);
    });
  });
});
