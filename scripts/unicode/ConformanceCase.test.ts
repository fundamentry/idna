import { describe, expect, it } from 'vitest';

import { ConformanceCase } from './ConformanceCase.ts';

const data = (columns: readonly string[]): ConformanceCase.Data =>
  ConformanceCase.of(columns).data();

describe('ConformanceCase', () => {
  describe('of', () => {
    it('must read every outcome from its own columns', () => {
      expect(
        data([
          'Bücher',
          'bücher',
          '[]',
          'xn--bcher-kva',
          '[V6]',
          'bucher',
          '[B1, V6]',
        ])
      ).toEqual({
        source: 'Bücher',
        toUnicode: { value: 'bücher', codes: [] },
        toAsciiNontransitional: { value: 'xn--bcher-kva', codes: ['V6'] },
        toAsciiTransitional: { value: 'bucher', codes: ['B1', 'V6'] },
      });
    });

    it('must take a blank value or status from the outcome before it', () => {
      expect(data(['a', '', '[P4]', '', '', 'b', ''])).toEqual({
        source: 'a',
        toUnicode: { value: 'a', codes: ['P4'] },
        toAsciiNontransitional: { value: 'a', codes: ['P4'] },
        toAsciiTransitional: { value: 'b', codes: ['P4'] },
      });
    });

    it.each([
      ['in order', '[V6, B1]', ['B1', 'V6']],
      ['once', '[B1, B1]', ['B1']],
      ['without compatibility codes', '[X4_2, A4_2]', ['A4_2']],
    ])('must write the codes %s', (_, status, codes) => {
      expect(data(['a', '', status])).toMatchObject({
        toUnicode: { codes },
      });
    });

    it('must take missing columns from the outcome before it', () => {
      expect(data(['a'])).toMatchObject({
        toAsciiTransitional: { value: 'a', codes: [] },
      });
    });

    it.each([
      ['a short escape', '\\u00DF', '\u{DF}'],
      ['a long escape', '\\x{1F600}', '\u{1F600}'],
      ['escapes among characters', 'a\\u00DFb', 'a\u{DF}b'],
      ['the empty string', '""', ''],
    ])('must unescape %s', (_, column, expected) => {
      expect(data([column])).toMatchObject({ source: expected });
    });
  });
});
