import { describe, expect, it } from 'vitest';

import { UnicodeScalarValue } from '@fundamentry/scalar';

import { LeadingMarkViolation } from '#project/violation';

import { LeadingMarkCriterion } from './LeadingMarkCriterion.js';

describe('LeadingMarkCriterion', () => {
  const criterion = new LeadingMarkCriterion();

  describe('violations', () => {
    it.each([
      ['a mark after a letter', 'a\u{301}'],
      ['an empty label', ''],
      ['a mark after an unpaired surrogate', '\u{D800}\u{301}'],
    ])('must accept %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it('must refuse a leading combining mark', () => {
      expect(criterion.violations('\u{301}a')).toEqual([
        new LeadingMarkViolation('\u{301}a', UnicodeScalarValue.of(0x301)),
      ]);
    });
  });
});
