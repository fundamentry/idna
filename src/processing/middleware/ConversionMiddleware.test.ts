import { describe, expect, it, vi } from 'vitest';

import { type Pipeline } from '@fundamentry/pipeline';

import {
  LeadingHyphenViolation,
  MalformedPunycodeViolation,
  type Violation,
} from '#project/violation';

import { Label } from '../Label.js';
import { type Outcome } from '../Outcome.js';

import { ConversionMiddleware } from './ConversionMiddleware.js';

describe('ConversionMiddleware', () => {
  const options: Omit<ConversionMiddleware.Options, 'ignoreInvalidPunycode'> = {
    checkBidi: false,
    checkHyphens: true,
    checkJoiners: false,
    useStd3AsciiRules: false,
    verifyDnsLength: false,
  };

  describe('handle', () => {
    describe('without ignoreInvalidPunycode', () => {
      const middleware = new ConversionMiddleware({
        ...options,
        ignoreInvalidPunycode: false,
      });

      it.each<[string, string[], string[], Violation[]]>([
        ['keep a label without the ACE prefix', ['de'], ['de'], []],
        ['decode a Punycode label', ['xn--bcher-kva'], ['b\u{FC}cher'], []],
        [
          'validate a label',
          ['-a'],
          ['-a'],
          [new LeadingHyphenViolation('-a')],
        ],
        [
          'validate a decoded label',
          ['xn----eha'],
          ['-\u{FC}'],
          [new LeadingHyphenViolation('-\u{FC}')],
        ],
        [
          'refuse invalid Punycode',
          ['xn--0'],
          ['xn--0'],
          [new MalformedPunycodeViolation('xn--0')],
        ],
      ])('must %s', (_, texts, converted, violations) => {
        const next = vi.fn<Pipeline.Handler<readonly Label[], Outcome>>();

        middleware.handle(texts.map(Label.of), next);

        const [labels = []] = next.mock.lastCall ?? [];

        expect(next).toHaveBeenCalledOnce();
        expect(labels.map(label => label.text())).toEqual(converted);
        expect(labels.flatMap(label => label.violations())).toEqual(violations);
      });
    });

    describe('with ignoreInvalidPunycode', () => {
      const middleware = new ConversionMiddleware({
        ...options,
        ignoreInvalidPunycode: true,
      });

      it.each([
        ['keep invalid Punycode', ['xn--0'], ['xn--0']],
        ['decode a Punycode label', ['xn--bcher-kva'], ['b\u{FC}cher']],
      ])('must %s', (_, texts, converted) => {
        const next = vi.fn<Pipeline.Handler<readonly Label[], Outcome>>();

        middleware.handle(texts.map(Label.of), next);

        const [labels = []] = next.mock.lastCall ?? [];

        expect(next).toHaveBeenCalledOnce();
        expect(labels.map(label => label.text())).toEqual(converted);
        expect(labels.flatMap(label => label.violations())).toEqual([]);
      });
    });
  });
});
