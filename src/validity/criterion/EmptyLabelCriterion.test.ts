import { describe, expect, it } from 'vitest';

import { EmptyLabelViolation } from '#project/violation';

import { EmptyLabelCriterion } from './EmptyLabelCriterion.js';

describe('EmptyLabelCriterion', () => {
  const criterion = new EmptyLabelCriterion();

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
    it('must accept labels that are not empty', () => {
      expect(criterion.violations('a.b')).toEqual([]);
    });

    it.each([
      ['an empty label between dots', 'a..b', 1],
      ['the empty root label', 'a.b.', 1],
      ['an empty domain name', '', 1],
      ['every empty label', '.a.', 2],
    ])('must refuse %s', (_, text, count) => {
      expect(criterion.violations(text)).toEqual(
        Array.from({ length: count }, () => new EmptyLabelViolation())
      );
    });
  });
});
