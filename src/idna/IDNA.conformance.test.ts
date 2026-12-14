import { describe, expect, it } from 'vitest';

import conformance from './IDNA.conformance.test.json' with { type: 'json' };
import { IDNA } from './IDNA.js';

describe('IDNA', () => {
  const everyCheck = {
    useStd3AsciiRules: true,
    checkHyphens: true,
    checkBidi: true,
    checkJoiners: true,
    verifyDnsLength: true,
  } satisfies Partial<IDNA.Options>;
  const checksOffByDefault = {
    useStd3AsciiRules: ['U1'],
    checkHyphens: ['V2', 'V3'],
    verifyDnsLength: ['A4_1', 'A4_2'],
  } satisfies Partial<Record<keyof IDNA.Options, readonly string[]>>;
  const codesIgnoredByDefault = Object.values(checksOffByDefault).flat();
  const strict = IDNA.of(everyCheck);
  const transitional = IDNA.of({ ...everyCheck, transitionalProcessing: true });
  const defaults = IDNA.of();

  it.each(conformance.cases)(
    'must pass toUnicode: $source',
    ({ source, toUnicode }) => {
      expect(strict.toUnicode(source)).toConformTo(toUnicode);
    }
  );

  it.each(conformance.cases)(
    'must pass nontransitional toASCII: $source',
    ({ source, toAsciiNontransitional }) => {
      expect(strict.toASCII(source)).toConformToAscii(toAsciiNontransitional);
    }
  );

  it.each(conformance.cases)(
    'must pass toASCII with the defaults: $source',
    ({ source, toAsciiNontransitional: { value, codes } }) => {
      expect(defaults.toASCII(source)).toConformToAscii({
        value,
        codes: codes.filter(code => !codesIgnoredByDefault.includes(code)),
      });
    }
  );

  it.each(conformance.cases)(
    'must pass transitional toASCII: $source',
    ({ source, toAsciiTransitional }) => {
      expect(transitional.toASCII(source)).toConformToAscii(
        toAsciiTransitional
      );
    }
  );
});
