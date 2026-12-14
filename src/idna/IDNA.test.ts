import { describe, expect, expectTypeOf, it } from 'vitest';

import { type Result } from '@fundamentry/coproduct';

import { InvalidDomainName } from '#project/processing';
import {
  EmptyLabelViolation,
  LeadingHyphenViolation,
  MalformedPunycodeViolation,
  UndeterminedDirectionViolation,
} from '#project/violation';

import { IDNA } from './IDNA.js';

describe('IDNA', () => {
  describe('toASCII', () => {
    it('must brand the domain name as ASCII', () => {
      expectTypeOf(IDNA.of().toASCII('a')).toEqualTypeOf<
        Result<IDNA.ASCII, InvalidDomainName>
      >();
      expectTypeOf<IDNA.ASCII>().toExtend<string>();
      expectTypeOf<string>().not.toExtend<IDNA.ASCII>();
      expectTypeOf<IDNA.Unicode>().not.toExtend<IDNA.ASCII>();
    });

    it.each([
      ['an ASCII domain name', 'example.com', 'example.com'],
      ['upper case', 'Example.COM', 'example.com'],
      ['a non-ASCII label', 'bücher.example', 'xn--bcher-kva.example'],
      ['an ideographic full stop', 'bücher。example', 'xn--bcher-kva.example'],
      ['a deviation character', 'faß.de', 'xn--fa-hia.de'],
      ['a Punycode label', 'xn--bcher-kva.example', 'xn--bcher-kva.example'],
      ['an underscore', '_dmarc.example', '_dmarc.example'],
      ['a leading hyphen', '-a.example', '-a.example'],
      ['a root label', 'example.com.', 'example.com.'],
      ['an empty label', 'a..b', 'a..b'],
    ])('must convert %s by default', (_, domain, expected) => {
      expect(IDNA.of().toASCII(domain)).toBeSuccess(expected);
    });

    it.each([
      [
        'invalid Punycode',
        'xn--0.example',
        ["the label 'xn--0' is not valid Punycode"],
      ],
      [
        'a disallowed code point',
        'a\u{FFFD}b.example',
        [
          "the label 'a\u{FFFD}b' contains '\u{FFFD}' (U+FFFD), which is not allowed in domain names",
        ],
      ],
      [
        'a leading combining mark',
        '\u{0301}a.example',
        ["the label '\u{0301}a' begins with a combining mark (U+0301)"],
      ],
      [
        'a misplaced zero width joiner',
        'a\u{200D}b',
        [
          "the label 'a\u{200D}b' contains a zero width joiner (U+200D) that does not follow a virama",
        ],
      ],
      [
        'a right-to-left label after a number',
        '0a.\u{05D0}',
        [
          "the label '0a' begins with neither a left-to-right nor a right-to-left letter, although the domain name has right-to-left text",
        ],
      ],
      [
        'a lone surrogate',
        'a\u{D800}b',
        [
          "the label 'a\u{D800}b' contains an unpaired surrogate (U+D800)",
          "the label 'a\u{D800}b' cannot be converted to Punycode",
        ],
      ],
    ])('must refuse %s by default', (_, domain, expected) => {
      expect(IDNA.of().toASCII(domain)).toBeRejected(expected);
    });

    it('must report the processed domain name and the label of each violation', () => {
      expect(IDNA.of().toASCII('Bücher.xn--0')).toBeFailure(
        new InvalidDomainName('bücher.xn--0', [
          new MalformedPunycodeViolation('xn--0'),
        ])
      );
    });

    it.each([
      ['checkBidi', '0a.\u{05D0}', { checkBidi: false }, '0a.xn--4db'],
      ['checkJoiners', 'a\u{200D}b', { checkJoiners: false }, 'xn--ab-m1t'],
      [
        'transitionalProcessing',
        'faß.de',
        { transitionalProcessing: true },
        'fass.de',
      ],
      [
        'ignoreInvalidPunycode',
        'xn--0.example',
        { ignoreInvalidPunycode: true },
        'xn--0.example',
      ],
    ])('must apply %s to convert %s', (_, domain, options, expected) => {
      expect(IDNA.of(options).toASCII(domain)).toBeSuccess(expected);
    });

    it.each([
      [
        'useStd3AsciiRules',
        '_dmarc.example',
        { useStd3AsciiRules: true },
        [
          "the label '_dmarc' contains '_' (U+005F), which hostnames do not allow",
        ],
      ],
      [
        'checkHyphens',
        '-a.example',
        { checkHyphens: true },
        ["the label '-a' begins with a hyphen"],
      ],
      [
        'verifyDnsLength',
        'example.com.',
        { verifyDnsLength: true },
        ['a label is empty'],
      ],
      [
        'verifyDnsLength',
        `${'a'.repeat(63)}.${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(63)}`,
        { verifyDnsLength: true },
        ['the domain name is 255 characters long, but at most 253 are allowed'],
      ],
      [
        'ignoreInvalidPunycode',
        'xn--ä.example',
        { ignoreInvalidPunycode: true },
        [
          "the label 'xn--ä' begins with 'xn--' but contains characters other than ASCII",
        ],
      ],
    ])('must apply %s to refuse %s', (_, domain, options, expected) => {
      expect(IDNA.of(options).toASCII(domain)).toBeRejected(expected);
    });
  });

  describe('toUnicode', () => {
    it('must brand the domain name as Unicode', () => {
      expectTypeOf(IDNA.of().toUnicode('a')).toEqualTypeOf<
        Result<IDNA.Unicode, InvalidDomainName>
      >();
      expectTypeOf<IDNA.Unicode>().toExtend<string>();
      expectTypeOf<IDNA.ASCII>().not.toExtend<IDNA.Unicode>();
    });

    it.each([
      ['an ASCII domain name', 'example.com', 'example.com'],
      ['a Punycode label', 'xn--bcher-kva.example', 'bücher.example'],
      ['upper case', 'XN--BCHER-KVA.Example', 'bücher.example'],
      ['a deviation character', 'xn--fa-hia.de', 'faß.de'],
    ])('must convert %s by default', (_, domain, expected) => {
      expect(IDNA.of().toUnicode(domain)).toBeSuccess(expected);
    });

    it('must refuse invalid Punycode by default', () => {
      expect(IDNA.of().toUnicode('xn--0.example')).toBeRejected([
        "the label 'xn--0' is not valid Punycode",
      ]);
    });

    it('must normalise a label that is not in Normalization Form C', () => {
      expect(IDNA.of().toUnicode('bu\u{0308}cher.example')).toBeSuccess(
        'b\u{FC}cher.example'
      );
    });

    it('must refuse a Punycode label that is not in Normalization Form C', () => {
      expect(IDNA.of().toUnicode('xn--bucher-xyd.example')).toBeRejected([
        "the label 'bu\u{0308}cher' is not in Unicode Normalization Form C",
      ]);
    });

    it('must keep the converted domain name of a failure', () => {
      expect(IDNA.of().toUnicode('xn--bcher-kva.xn--0')).toBeFailure(
        new InvalidDomainName('bücher.xn--0', [
          new MalformedPunycodeViolation('xn--0'),
        ])
      );
    });

    it('must apply the options', () => {
      expect(
        IDNA.of({ transitionalProcessing: true }).toUnicode('faß.de')
      ).toBeSuccess('fass.de');
    });
  });

  describe('pipelines', () => {
    const options: IDNA.Options = {
      checkBidi: true,
      checkHyphens: true,
      checkJoiners: true,
      ignoreInvalidPunycode: false,
      transitionalProcessing: false,
      useStd3AsciiRules: false,
      verifyDnsLength: true,
    };

    describe('toASCII with every option', () => {
      it('must encode every non-ASCII label', () => {
        expect(IDNA.of(options).toASCII('B\u{FC}cher.de')).toBeSuccess(
          'xn--bcher-kva.de'
        );
      });

      it('must check the DNS limits with verifyDnsLength', () => {
        expect(IDNA.of(options).toASCII('a..b')).toBeFailure(
          new InvalidDomainName('a..b', [new EmptyLabelViolation()])
        );
      });

      it('must skip the DNS limits without verifyDnsLength', () => {
        expect(
          IDNA.of({ ...options, verifyDnsLength: false }).toASCII('a..b')
        ).toBeSuccess('a..b');
      });

      it('must fail with the processed domain name, label violations first', () => {
        expect(IDNA.of(options).toASCII('-\u{DC}..b')).toBeFailure(
          new InvalidDomainName('-\u{FC}..b', [
            new LeadingHyphenViolation('-\u{FC}'),
            new EmptyLabelViolation(),
          ])
        );
      });
    });

    describe('toUnicode with every option', () => {
      it('must refuse invalid Punycode', () => {
        expect(
          IDNA.of({ ...options, checkHyphens: false }).toUnicode('xn--0')
        ).toBeFailure(
          new InvalidDomainName('xn--0', [
            new MalformedPunycodeViolation('xn--0'),
          ])
        );
      });

      it('must keep invalid Punycode with ignoreInvalidPunycode', () => {
        expect(
          IDNA.of({
            ...options,
            checkHyphens: false,
            ignoreInvalidPunycode: true,
          }).toUnicode('xn--0')
        ).toBeSuccess('xn--0');
      });

      it.each([
        ['nontransitionally', false, 'fa\u{DF}.de'],
        ['transitionally', true, 'fass.de'],
      ])('must map the domain name %s', (_, transitionalProcessing, text) => {
        const idna = IDNA.of({
          ...options,
          transitionalProcessing,
        });

        expect(idna.toUnicode('Fa\u{DF}.DE')).toBeSuccess(text);
      });

      it('must convert Punycode labels', () => {
        expect(IDNA.of(options).toUnicode('xn--bcher-kva.de')).toBeSuccess(
          'b\u{FC}cher.de'
        );
      });

      it('must skip the DNS limits', () => {
        expect(IDNA.of(options).toUnicode('a..b')).toBeSuccess('a..b');
      });

      it('must fail with the processed domain name and its violations', () => {
        expect(IDNA.of(options).toUnicode('-A.b')).toBeFailure(
          new InvalidDomainName('-a.b', [new LeadingHyphenViolation('-a')])
        );
      });

      it('must check the bidi rule with checkBidi', () => {
        expect(IDNA.of(options).toUnicode('\u{5D0}.1')).toBeFailure(
          new InvalidDomainName('\u{5D0}.1', [
            new UndeterminedDirectionViolation('1'),
          ])
        );
      });

      it('must skip the bidi rule without checkBidi', () => {
        expect(
          IDNA.of({ ...options, checkBidi: false }).toUnicode('\u{5D0}.1')
        ).toBeSuccess('\u{5D0}.1');
      });
    });
  });
});
