import { describe, expect, it } from 'vitest';

import { Decoding, LenientDecoding } from '#project/decoding';
import { Criteria } from '#project/validity';
import {
  LeadingHyphenViolation,
  MalformedPunycodeViolation,
  NonAsciiPunycodeViolation,
  RedundantPunycodeViolation,
  UndeterminedDirectionViolation,
  UnencodableLabelViolation,
} from '#project/violation';

import { Label } from './Label.js';

describe('Label', () => {
  const options: Criteria.Options = {
    checkBidi: true,
    checkHyphens: true,
    checkJoiners: true,
    useStd3AsciiRules: false,
    verifyDnsLength: false,
  };
  const criteria = Criteria.validity(options);
  const decoding = new Decoding();

  describe('text', () => {
    it('must return the text of the label', () => {
      expect(Label.of('b\u{FC}cher').text()).toBe('b\u{FC}cher');
    });
  });

  describe('violations', () => {
    it('must be empty for a new label', () => {
      expect(Label.of('-a').violations()).toEqual([]);
    });
  });

  describe('isRightToLeft', () => {
    it.each([
      ['a right-to-left letter', '\u{5D0}'],
      ['an Arabic-Indic digit', 'a\u{661}'],
    ])('must be true for a label with %s', (_, text) => {
      expect(Label.of(text).isRightToLeft()).toBe(true);
    });

    it('must be false for a label with only left-to-right text and digits', () => {
      expect(Label.of('a1').isRightToLeft()).toBe(false);
    });
  });

  describe('converted', () => {
    it('must validate a label without the ACE prefix', () => {
      const label = Label.of('-a').converted(criteria, decoding);

      expect(label.text()).toBe('-a');
      expect(label.violations()).toEqual([new LeadingHyphenViolation('-a')]);
    });

    it('must decode a label with the ACE prefix', () => {
      const label = Label.of('xn--bcher-kva').converted(criteria, decoding);

      expect(label.text()).toBe('b\u{FC}cher');
      expect(label.violations()).toEqual([]);
    });

    it('must validate the decoded label', () => {
      const label = Label.of('xn----eha').converted(criteria, decoding);

      expect(label.text()).toBe('-\u{FC}');
      expect(label.violations()).toEqual([
        new LeadingHyphenViolation('-\u{FC}'),
      ]);
    });

    it('must refuse a decoded label that is ASCII', () => {
      const label = Label.of('xn--abc-').converted(criteria, decoding);

      expect(label.text()).toBe('abc');
      expect(label.violations()).toEqual([
        new RedundantPunycodeViolation('abc'),
      ]);
    });

    it('must keep the violations a decoded label already has', () => {
      const label = Label.of('-\u{FC}')
        .validated(criteria)
        .encoded()
        .converted(criteria, decoding);

      expect(label.text()).toBe('-\u{FC}');
      expect(label.violations()).toEqual([
        new LeadingHyphenViolation('-\u{FC}'),
        new LeadingHyphenViolation('-\u{FC}'),
      ]);
    });

    it('must refuse a label with the ACE prefix that is not ASCII', () => {
      const label = Label.of('xn--b\u{FC}cher').converted(criteria, decoding);

      expect(label.text()).toBe('xn--b\u{FC}cher');
      expect(label.violations()).toEqual([
        new NonAsciiPunycodeViolation('xn--b\u{FC}cher'),
      ]);
    });

    it('must refuse invalid Punycode', () => {
      const label = Label.of('xn--0').converted(criteria, decoding);

      expect(label.text()).toBe('xn--0');
      expect(label.violations()).toEqual([
        new MalformedPunycodeViolation('xn--0'),
      ]);
    });

    it('must keep invalid Punycode as it is with ignoreInvalidPunycode', () => {
      const label = Label.of('xn--0').converted(
        criteria,
        new LenientDecoding()
      );

      expect(label.text()).toBe('xn--0');
      expect(label.violations()).toEqual([]);
    });
  });

  describe('encoded', () => {
    it('must keep an ASCII label as it is', () => {
      expect(Label.of('abc').encoded().text()).toBe('abc');
    });

    it('must encode a label that is not ASCII with the ACE prefix', () => {
      expect(Label.of('b\u{FC}cher').encoded().text()).toBe('xn--bcher-kva');
    });

    it('must keep the violations of the label', () => {
      const label = Label.of('-\u{FC}').converted(criteria, decoding).encoded();

      expect(label.text()).toBe('xn----eha');
      expect(label.violations()).toEqual([
        new LeadingHyphenViolation('-\u{FC}'),
      ]);
    });

    it('must refuse a label with an unpaired surrogate', () => {
      const label = Label.of('a\u{D800}').encoded();

      expect(label.text()).toBe('a\u{D800}');
      expect(label.violations()).toEqual([
        new UnencodableLabelViolation('a\u{D800}'),
      ]);
    });
  });

  describe('validated', () => {
    it('must add the violations of the criteria', () => {
      const label = Label.of('1a').validated(Criteria.bidi(options));

      expect(label.text()).toBe('1a');
      expect(label.violations()).toEqual([
        new UndeterminedDirectionViolation('1a'),
      ]);
    });

    it('must keep the violations the label already has', () => {
      const label = Label.of('-1a')
        .converted(criteria, decoding)
        .validated(Criteria.bidi(options));

      expect(label.violations()).toEqual([
        new LeadingHyphenViolation('-1a'),
        new UndeterminedDirectionViolation('-1a'),
      ]);
    });
  });
});
