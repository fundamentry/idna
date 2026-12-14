import { describe, expect, it } from 'vitest';

import { UnicodeScalarValue } from '@fundamentry/scalar';

import { DisallowedCharacterViolation } from '#project/violation';

import { DisallowedCharacterCriterion } from './DisallowedCharacterCriterion.js';

describe('DisallowedCharacterCriterion', () => {
  const criterion = new DisallowedCharacterCriterion();

  describe('violations', () => {
    it.each([
      ['valid characters', 'ab1'],
      ['a deviation character', 'fa\u{DF}'],
    ])('must accept %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it.each([
      ['a disallowed character', 'a\u{FFFD}', 0xfffd],
      ['a mapped character', 'aB', 0x42],
      ['an ignored character', 'a\u{AD}', 0xad],
    ])('must refuse %s', (_, label, value) => {
      expect(criterion.violations(label)).toEqual([
        new DisallowedCharacterViolation(label, UnicodeScalarValue.of(value)),
      ]);
    });

    it('must report a repeated character once', () => {
      expect(criterion.violations('a\u{FFFD}b\u{FFFD}')).toEqual([
        new DisallowedCharacterViolation(
          'a\u{FFFD}b\u{FFFD}',
          UnicodeScalarValue.of(0xfffd)
        ),
      ]);
    });
  });
});
