import { describe, expect, it } from 'vitest';

import { MixedDigitsViolation } from '#project/violation';

import { MixedDigitsCriterion } from './MixedDigitsCriterion.js';

describe('MixedDigitsCriterion', () => {
  const criterion = new MixedDigitsCriterion();

  describe('violations', () => {
    it.each([
      ['European digits', '\u{5D0}12'],
      ['Arabic-Indic digits', '\u{628}\u{661}\u{662}'],
      ['a label that does not start right-to-left', '1\u{661}'],
    ])('must accept %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it.each([['both kinds of digits', '\u{628}1\u{661}']])(
      'must refuse %s',
      (_, label) => {
        expect(criterion.violations(label)).toEqual([
          new MixedDigitsViolation(label),
        ]);
      }
    );
  });
});
