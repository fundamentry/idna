import { afterEach, describe, expect, it, vi } from 'vitest';

import { UnicodeFile } from './UnicodeFile.ts';
import { UnicodeVersion } from './UnicodeVersion.ts';

const CONTENTS = [
  '# DerivedJoiningType-18.0.0.txt',
  '# @missing: 0000..10FFFF; Non_Joining',
  '',
  '0620          ; D # Lo       ARABIC LETTER KASHMIRI YEH',
  '0622..0625    ; R # Lo   [4] ARABIC LETTER ALEF WITH MADDA ABOVE..',
  '1E900..1E943 ; D; extra',
].join('\n');

const respond = (body: string, status = 200): void => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response(body, { status })))
  );
};

describe('UnicodeFile', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('download', () => {
    it('must download a file of the version from unicode.org', async () => {
      respond(CONTENTS);

      const file = await UnicodeFile.download(
        UnicodeVersion.of('18.0.0'),
        'ucd/extracted/DerivedJoiningType.txt'
      );

      expect(file.records()).toEqual(UnicodeFile.of(CONTENTS).records());
      expect(fetch).toHaveBeenCalledWith(
        'https://www.unicode.org/Public/18.0.0/ucd/extracted/DerivedJoiningType.txt'
      );
    });

    it('must throw for a failed download', async () => {
      respond('', 404);

      await expect(
        UnicodeFile.download(UnicodeVersion.of('18.0.0'), 'a.txt')
      ).rejects.toThrow(
        'Unicode download failed: 404 for https://www.unicode.org/Public/18.0.0/a.txt'
      );
    });

    it('must throw for a file of another version', async () => {
      respond(CONTENTS);

      await expect(
        UnicodeFile.download(UnicodeVersion.of('19.0.0'), 'a.txt')
      ).rejects.toThrow('Unicode file a.txt is not of version 19.0.0');
    });
  });

  describe('isOfVersion', () => {
    it.each([
      ['a version line of the version', '# Version: 18.0.0\n', true],
      ['a file name with the version', '# DerivedBidiClass-18.0.0.txt\n', true],
      ['a version line of another version', '# Version: 17.0.0\n', false],
      [
        'a file name with another version',
        '# DerivedBidiClass-17.0.0.txt\n',
        false,
      ],
      ['no version', '# Unversioned\n', false],
    ])('must answer for %s', (_, contents, expected) => {
      expect(
        UnicodeFile.of(contents).isOfVersion(UnicodeVersion.of('18.0.0'))
      ).toBe(expected);
    });
  });

  describe('rows', () => {
    it('must read the fields of every line that is not blank or a comment', () => {
      expect(
        UnicodeFile.of(
          [
            '# Bidi_Class (bc)',
            '',
            'bc ; AL                               ; Arabic_Letter',
            'gc ; L  ; Letter ; # a trailing comment',
            '   ',
          ].join('\n')
        ).rows()
      ).toEqual([
        ['bc', 'AL', 'Arabic_Letter'],
        ['gc', 'L', 'Letter', ''],
      ]);
    });
  });

  describe('records', () => {
    it('must read the @missing lines before the data lines', () => {
      expect(UnicodeFile.of(CONTENTS).records()).toEqual([
        { first: 0, last: 0x10ffff, fields: ['Non_Joining'] },
        { first: 0x620, last: 0x620, fields: ['D'] },
        { first: 0x622, last: 0x625, fields: ['R'] },
        { first: 0x1e900, last: 0x1e943, fields: ['D', 'extra'] },
      ]);
    });
  });
});
