import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Generator } from './Generator.ts';
import { UnicodeVersion } from './UnicodeVersion.ts';

const SOURCES: Readonly<Record<string, string>> = {
  'idna/IdnaMappingTable.txt': [
    '# Version: 18.0.0',
    '0000..0040 ; disallowed',
    '0041 ; mapped ; 0061',
    '0042..0060 ; disallowed',
    '0061 ; valid',
    '0062..00AC ; disallowed',
    '00AD ; ignored',
    '00AE..00DE ; disallowed',
    '00DF ; deviation ; 0073 0073',
    '00E0..10FFFF ; disallowed',
  ].join('\n'),
  'idna/IdnaTestV2.txt': '# Version: 18.0.0\na; ; ; \n',
  'ucd/extracted/DerivedBidiClass.txt': [
    '# DerivedBidiClass-18.0.0.txt',
    '# @missing: 0000..10FFFF; Left_To_Right',
    '# @missing: 0590..05FF; Right_To_Left',
    '0030..0039 ; EN',
    '05D0 ; R',
  ].join('\n'),
  'ucd/extracted/DerivedJoiningType.txt': [
    '# DerivedJoiningType-18.0.0.txt',
    '# @missing: 0000..10FFFF; Non_Joining',
    '0628 ; D',
  ].join('\n'),
  'ucd/extracted/DerivedGeneralCategory.txt': [
    '# DerivedGeneralCategory-18.0.0.txt',
    '0041 ; Lu',
    '0301 ; Mn',
    '0903 ; Mc',
  ].join('\n'),
  'ucd/extracted/DerivedCombiningClass.txt': [
    '# DerivedCombiningClass-18.0.0.txt',
    '0301 ; 230',
    '094D ; 9',
  ].join('\n'),
  'ucd/PropertyValueAliases.txt': [
    '# PropertyValueAliases-18.0.0.txt',
    '',
    '# Bidi_Class (bc)',
    '',
    'bc ; EN                               ; European_Number',
    'bc ; L                                ; Left_To_Right',
    'bc ; R                                ; Right_To_Left',
    '',
    '# General_Category (gc)',
    '',
    'gc ; L                                ; Letter',
    '',
    '# Joining_Type (jt)',
    '',
    'jt ; D                                ; Dual_Joining',
    'jt ; U                                ; Non_Joining',
  ].join('\n'),
};

const serve = (sources: Readonly<Record<string, string>>): void => {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) =>
      Promise.resolve(
        new Response(
          sources[url.replace('https://www.unicode.org/Public/18.0.0/', '')]
        )
      )
    )
  );
};

describe('Generator', () => {
  let root = '';

  const read = async (path: string): Promise<unknown> =>
    JSON.parse(await readFile(join(root, path), 'utf8'));

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'idna-generator-'));
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    await rm(root, { recursive: true });
  });

  describe('generate', () => {
    it.each([
      [
        'statuses',
        ['valid', 'ignored', 'mapped', 'deviation', 'disallowed'],
        {
          0: 4,
          0x41: 2,
          0x42: 4,
          0x61: 0,
          0x62: 4,
          0xad: 1,
          0xae: 4,
          0xdf: 3,
          0xe0: 4,
        },
      ],
      [
        'replacements',
        ['', 'a', 'ss'],
        { 0: 0, 0x41: 1, 0x42: 0, 0xdf: 2, 0xe0: 0 },
      ],
      [
        'bidi-classes',
        ['EN', 'L', 'R'],
        { 0: 1, 0x30: 0, 0x3a: 1, 0x590: 2, 0x600: 1 },
      ],
      ['joining-types', ['D', 'U'], { 0: 1, 0x628: 0, 0x629: 1 }],
    ])('must write the %s table', async (name, names, runs) => {
      serve(SOURCES);

      await Generator.of(root, UnicodeVersion.of('18.0.0')).generate();

      expect(await read(`src/unicode/data/${name}.json`)).toEqual({
        version: '18.0.0',
        names,
        runs,
      });
    });

    it.each([
      ['marks', { 0x301: 0x301, 0x903: 0x903 }],
      ['viramas', { 0x94d: 0x94d }],
    ])('must write the %s set', async (name, ranges) => {
      serve(SOURCES);

      await Generator.of(root, UnicodeVersion.of('18.0.0')).generate();

      expect(await read(`src/unicode/data/${name}.json`)).toEqual({
        version: '18.0.0',
        ranges,
      });
    });

    it('must apply the defaults before the data lines', async () => {
      serve(SOURCES);

      await Generator.of(root, UnicodeVersion.of('18.0.0')).generate();

      expect(await read('src/unicode/data/bidi-classes.json')).toMatchObject({
        runs: { 0: 1, 0x30: 0, 0x3a: 1, 0x590: 2, 0x600: 1 },
      });
    });

    it('must write the conformance cases', async () => {
      serve(SOURCES);

      await Generator.of(root, UnicodeVersion.of('18.0.0')).generate();

      expect(await read('src/idna/IDNA.conformance.test.json')).toEqual({
        version: '18.0.0',
        cases: [
          {
            source: 'a',
            toUnicode: { value: 'a', codes: [] },
            toAsciiNontransitional: { value: 'a', codes: [] },
            toAsciiTransitional: { value: 'a', codes: [] },
          },
        ],
      });
    });

    it.each([
      [
        'an unknown IDNA status',
        'idna/IdnaMappingTable.txt',
        '# Version: 18.0.0\n0041 ; weird',
        'Unknown property value: weird',
      ],
      [
        'a code point without a status',
        'idna/IdnaMappingTable.txt',
        '# Version: 18.0.0\n0000..0040 ; valid',
        'Unassigned code point: U+0041',
      ],
      [
        'an unknown property value',
        'ucd/extracted/DerivedJoiningType.txt',
        '# DerivedJoiningType-18.0.0.txt\n0041 ; Nonsense',
        'Unknown property value: Nonsense',
      ],
      [
        'a value of another property',
        'ucd/extracted/DerivedJoiningType.txt',
        '# DerivedJoiningType-18.0.0.txt\n0041 ; Letter',
        'Unknown property value: Letter',
      ],
    ])('must throw for %s', async (_, path, text, message) => {
      serve({ ...SOURCES, [path]: text });

      await expect(
        Generator.of(root, UnicodeVersion.of('18.0.0')).generate()
      ).rejects.toThrow(message);
    });
  });
});
