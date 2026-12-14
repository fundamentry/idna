import { describe, expect, it } from 'vitest';

import { Surrogate, UnicodeScalarValue } from '@fundamentry/scalar';

import {
  DisallowedCharacterViolation,
  EmptyDomainNameViolation,
  EmptyLabelViolation,
  FullStopInLabelViolation,
  InvalidHostnameCharacterViolation,
  LeadingHyphenViolation,
  LeadingMarkViolation,
  MisplacedZeroWidthJoinerViolation,
  MixedDigitsViolation,
  MixedRightToLeftViolation,
  OverlongLabelViolation,
  ReservedPrefixViolation,
  RightToLeftEndingViolation,
  UndeterminedDirectionViolation,
  UnnormalisedLabelViolation,
  UnpairedSurrogateViolation,
  type Violation,
} from '#project/violation';

import { Criteria } from './Criteria.js';

describe('Criteria', () => {
  describe('violations', () => {
    const label = '-a_\u{200D}';

    it('must skip every optional criterion when the options are off', () => {
      const criteria = Criteria.validity({
        checkBidi: false,
        checkHyphens: false,
        checkJoiners: false,
        useStd3AsciiRules: false,
        verifyDnsLength: false,
      });

      expect(criteria.violations(label)).toEqual([]);
    });

    it('must check hyphens with checkHyphens', () => {
      const criteria = Criteria.validity({
        checkBidi: true,
        checkHyphens: true,
        checkJoiners: false,
        useStd3AsciiRules: false,
        verifyDnsLength: false,
      });

      expect(criteria.violations(label)).toEqual([
        new LeadingHyphenViolation(label),
      ]);
    });

    it('must check hostname characters with useStd3AsciiRules', () => {
      const criteria = Criteria.validity({
        checkBidi: false,
        checkHyphens: false,
        checkJoiners: false,
        useStd3AsciiRules: true,
        verifyDnsLength: false,
      });

      expect(criteria.violations(label)).toEqual([
        new InvalidHostnameCharacterViolation(
          label,
          UnicodeScalarValue.of(0x5f)
        ),
      ]);
    });

    it('must check joiners with checkJoiners', () => {
      const criteria = Criteria.validity({
        checkBidi: false,
        checkHyphens: false,
        checkJoiners: true,
        useStd3AsciiRules: false,
        verifyDnsLength: false,
      });

      expect(criteria.violations(label)).toEqual([
        new MisplacedZeroWidthJoinerViolation(label),
      ]);
    });

    it.each<[string, string, Violation]>([
      ['normalisation', 'a\u{301}', new UnnormalisedLabelViolation('a\u{301}')],
      [
        'unpaired surrogates',
        'a\u{D800}',
        new UnpairedSurrogateViolation('a\u{D800}', Surrogate.of(0xd800)),
      ],
      ['the reserved prefix', 'xn--a', new ReservedPrefixViolation('xn--a')],
      ['full stops', 'a.b', new FullStopInLabelViolation('a.b')],
      [
        'a leading mark',
        '\u{301}a',
        new LeadingMarkViolation('\u{301}a', UnicodeScalarValue.of(0x301)),
      ],
      [
        'disallowed characters',
        'a\u{FFFD}',
        new DisallowedCharacterViolation(
          'a\u{FFFD}',
          UnicodeScalarValue.of(0xfffd)
        ),
      ],
    ])('must always check %s', (_, text, violation) => {
      const criteria = Criteria.validity({
        checkBidi: false,
        checkHyphens: false,
        checkJoiners: false,
        useStd3AsciiRules: false,
        verifyDnsLength: false,
      });

      expect(criteria.violations(text)).toEqual([violation]);
    });

    it('must report violations in the order of the criteria', () => {
      const text = '-a\u{301}\u{FFFD}_\u{200D}';
      const criteria = Criteria.validity({
        checkBidi: true,
        checkHyphens: true,
        checkJoiners: true,
        useStd3AsciiRules: true,
        verifyDnsLength: false,
      });

      expect(criteria.violations(text)).toEqual([
        new UnnormalisedLabelViolation(text),
        new LeadingHyphenViolation(text),
        new DisallowedCharacterViolation(text, UnicodeScalarValue.of(0xfffd)),
        new InvalidHostnameCharacterViolation(
          text,
          UnicodeScalarValue.of(0x5f)
        ),
        new MisplacedZeroWidthJoinerViolation(text),
      ]);
    });
  });

  describe('dns', () => {
    it('must skip the DNS length limits without verifyDnsLength', () => {
      const criteria = Criteria.dns({
        checkBidi: true,
        checkHyphens: true,
        checkJoiners: true,
        useStd3AsciiRules: true,
        verifyDnsLength: false,
      });

      expect(criteria.violations('')).toEqual([]);
    });

    it('must report violations of the DNS length limits in their order', () => {
      const label = 'a'.repeat(64);
      const text = `${label}.`;
      const criteria = Criteria.dns({
        checkBidi: false,
        checkHyphens: false,
        checkJoiners: false,
        useStd3AsciiRules: false,
        verifyDnsLength: true,
      });

      expect(criteria.violations('')).toEqual([
        new EmptyDomainNameViolation(),
        new EmptyLabelViolation(),
      ]);
      expect(criteria.violations(text)).toEqual([
        new EmptyLabelViolation(),
        new OverlongLabelViolation(label),
      ]);
    });
  });

  describe('none', () => {
    it('must report no violations', () => {
      expect(Criteria.none().violations('-a..\u{D800}')).toEqual([]);
    });
  });

  describe('bidi', () => {
    const options: Criteria.Options = {
      checkBidi: true,
      checkHyphens: false,
      checkJoiners: false,
      useStd3AsciiRules: false,
      verifyDnsLength: false,
    };

    it('must skip the RFC 5893 rules without checkBidi', () => {
      expect(
        Criteria.bidi({ ...options, checkBidi: false }).violations('1a')
      ).toEqual([]);
    });

    it('must report violations of the RFC 5893 rules in their order', () => {
      const text = '\u{5D0}a1\u{661}-';

      expect(Criteria.bidi(options).violations(text)).toEqual([
        new MixedRightToLeftViolation(text),
        new RightToLeftEndingViolation(text),
        new MixedDigitsViolation(text),
      ]);
    });

    it('must report an undetermined direction', () => {
      expect(Criteria.bidi(options).violations('1a')).toEqual([
        new UndeterminedDirectionViolation('1a'),
      ]);
    });
  });
});
