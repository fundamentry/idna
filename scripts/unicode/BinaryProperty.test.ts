import { describe, expect, it } from 'vitest';

import { BinaryProperty } from './BinaryProperty.ts';
import { UnicodeVersion } from './UnicodeVersion.ts';

const written = (property: BinaryProperty): unknown =>
  JSON.parse(property.json(UnicodeVersion.of('18.0.0')));

describe('BinaryProperty', () => {
  describe('add', () => {
    it('must add every code point from first to last', () => {
      const property = BinaryProperty.of();

      property.add(0x41, 0x5a);

      expect(written(property)).toMatchObject({ ranges: { 0x41: 0x5a } });
    });

    it('must add code point 0', () => {
      const property = BinaryProperty.of();

      property.add(0, 1);

      expect(written(property)).toMatchObject({ ranges: { 0: 1 } });
    });

    it('must order ranges added out of order', () => {
      const property = BinaryProperty.of();

      property.add(0x300, 0x36f);
      property.add(0x41, 0x41);

      expect(written(property)).toMatchObject({
        ranges: { 0x41: 0x41, 0x300: 0x36f },
      });
    });

    it('must merge neighbouring and overlapping ranges', () => {
      const property = BinaryProperty.of();

      property.add(0x10, 0x1f);
      property.add(0x20, 0x2f);
      property.add(0x28, 0x3f);

      expect(written(property)).toMatchObject({ ranges: { 0x10: 0x3f } });
    });
  });

  describe('json', () => {
    it('must write one range per line, keyed by its first code point', () => {
      const property = BinaryProperty.of();

      property.add(0x41, 0x5a);
      property.add(0x10ffff, 0x10ffff);

      expect(property.json(UnicodeVersion.of('18.0.0'))).toBe(
        [
          '{',
          '  "version": "18.0.0",',
          '  "ranges": {',
          '    "65": 90,',
          '    "1114111": 1114111',
          '  }',
          '}',
          '',
        ].join('\n')
      );
    });

    it('must write no ranges when nothing is added', () => {
      expect(written(BinaryProperty.of())).toEqual({
        version: '18.0.0',
        ranges: {},
      });
    });
  });
});
