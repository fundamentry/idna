import { describe, expect, it } from 'vitest';

import { type Option } from '@fundamentry/coproduct';
import { CodePoint } from '@fundamentry/scalar';

import { Punycode } from './Punycode.js';

const SAMPLES: readonly (readonly [string, string, string])[] = [
  ['A', 'ليهمابتكلموشعربي؟', 'egbpdaj6bu4bxfgehfvwxn'],
  ['B', '他们为什么不说中文', 'ihqwcrb4cv8a8dqg056pqjye'],
  ['C', '他們爲什麽不說中文', 'ihqwctvzc91f659drss3x8bo0yb'],
  ['D', 'Pročprostěnemluvíčesky', 'Proprostnemluvesky-uyb24dma41a'],
  ['E', 'למההםפשוטלאמדבריםעברית', '4dbcagdahymbxekheh6e0a7fei0b'],
  [
    'F',
    'यहल\u{94B}गह\u{93F}न\u{94D}द\u{940}क\u{94D}य\u{94B}\u{902}नह\u{940}\u{902}ब\u{94B}लसकत\u{947}ह\u{948}\u{902}',
    'i1baa7eci9glrd9b2ae1bj0hfcgg6iyaf8o0a1dig0cd',
  ],
  [
    'G',
    'なぜみんな日本語を話してくれないのか',
    'n8jok5ay5dzabd5bym9f0cm5685rrjetr6pdxa',
  ],
  [
    'H',
    '세계의모든사람들이한국어를이해한다면얼마나좋을까',
    '989aomsvi5e83db1d2a355cv1e0vak1dwrv93d5xbh15a0dt30a5jpsd879ccm6fea98c',
  ],
  ['I', 'почемужеонинеговорятпорусски', 'b1abfaaepdrnnbgefbadotcwatmq2g4l'],
  [
    'J',
    'PorquénopuedensimplementehablarenEspañol',
    'PorqunopuedensimplementehablarenEspaol-fmd56a',
  ],
  [
    'K',
    'TạisaohọkhôngthểchỉnóitiếngViệt',
    'TisaohkhngthchnitingVit-kjcr8268qyxafd2f1b9g',
  ],
  ['L', '3年B組金八先生', '3B-ww4c5e180e575a65lsy2b'],
  [
    'M',
    '安室奈美恵-with-SUPER-MONKEYS',
    '-with-SUPER-MONKEYS-pc58ag80a8qai00g7n9n',
  ],
  [
    'N',
    'Hello-Another-Way-それぞれの場所',
    'Hello-Another-Way--fc4qua05auwb3674vfr0b',
  ],
  ['O', 'ひとつ屋根の下2', '2-u9tlzr9756bt3uc0v'],
  ['P', 'MajiでKoiする5秒前', 'MajiKoi5-783gue6qz075azm5e'],
  ['Q', 'パフィーdeルンバ', 'de-jg4avhby1noc0d'],
  ['R', 'そのスピードで', 'd9juau41awczczp'],
  ['S', '-> $1.00 <-', '-> $1.00 <--'],
];

describe('Punycode', () => {
  describe('decode', () => {
    const decode = (encoded: string): Option<string> =>
      Punycode.decode(encoded).map(codePoints => codePoints.join(''));

    it.each(SAMPLES)('must decode RFC 3492 sample %s', (_, text, encoded) => {
      expect(decode(encoded)).toBePresent(text);
    });

    it('must decode the empty string as no code points', () => {
      expect(decode('')).toBePresent('');
    });

    it.each(['TDA', 'tDa'])("must read digits in either case: '%s'", input => {
      expect(decode(input)).toBePresent('\u{FC}');
    });

    it('must keep the case of the basic code points', () => {
      expect(decode('MNCHEN-3YA')).toBePresent('M\u{FC}NCHEN');
    });

    it.each([
      ['a non-ASCII letter that lowercases to a digit', '\u{212A}da'],
      ['a non-basic code point before the delimiter', '\u{FC}-ab'],
      ['an invalid digit', 'ab!'],
      ['a leading delimiter', '-ab'],
      ['an unfinished integer', '0'],
      ['an integer that overflows', '99999999999'],
      ['a code point beyond U+10FFFF', '9999z'],
      ['a high surrogate', 'ib9b'],
      ['a low surrogate', 'a-qo7g'],
    ])('must refuse %s: %s', (_, input) => {
      expect(decode(input)).toBeAbsent();
    });
  });

  describe('encode', () => {
    it.each(SAMPLES)('must encode RFC 3492 sample %s', (_, text, encoded) => {
      expect(Punycode.encode(CodePoint.split(text))).toBe(encoded);
    });

    it('must encode no code points as the empty string', () => {
      expect(Punycode.encode([])).toBe('');
    });
  });
});
