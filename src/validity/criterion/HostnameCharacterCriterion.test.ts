import { describe, expect, it } from 'vitest';

import { UnicodeScalarValue } from '@fundamentry/scalar';

import { InvalidHostnameCharacterViolation } from '#project/violation';

import { HostnameCharacterCriterion } from './HostnameCharacterCriterion.js';

describe('HostnameCharacterCriterion', () => {
  const criterion = new HostnameCharacterCriterion();

  describe('enabled', () => {
    it.each([true, false])(
      'must follow useStd3AsciiRules being %s',
      useStd3AsciiRules => {
        expect(
          criterion.enabled({
            useStd3AsciiRules,
            checkBidi: !useStd3AsciiRules,
            checkHyphens: !useStd3AsciiRules,
            checkJoiners: !useStd3AsciiRules,
            verifyDnsLength: !useStd3AsciiRules,
          })
        ).toBe(useStd3AsciiRules);
      }
    );
  });

  describe('violations', () => {
    it.each([
      ['letters, digits and hyphens', 'a-1'],
      ['characters other than ASCII', '\u{FC}'],
    ])('must accept %s', (_, label) => {
      expect(criterion.violations(label)).toEqual([]);
    });

    it('must refuse any other ASCII character', () => {
      expect(criterion.violations('a_b')).toEqual([
        new InvalidHostnameCharacterViolation(
          'a_b',
          UnicodeScalarValue.of(0x5f)
        ),
      ]);
    });

    it('must report a repeated character once', () => {
      expect(criterion.violations('a_b_')).toEqual([
        new InvalidHostnameCharacterViolation(
          'a_b_',
          UnicodeScalarValue.of(0x5f)
        ),
      ]);
    });
  });
});
