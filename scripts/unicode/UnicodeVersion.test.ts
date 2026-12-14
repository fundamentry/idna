import { describe, expect, it } from 'vitest';

import { Equatable } from '@fundamentry/trait';

import { UnicodeVersion } from './UnicodeVersion.ts';

describe('UnicodeVersion', () => {
  describe('of', () => {
    it('must accept a major, minor and update version', () => {
      expect(UnicodeVersion.of('18.0.0').toString()).toBe('18.0.0');
    });

    it.each([
      ['nothing', ''],
      ['a major version alone', '18'],
      ['a missing update version', '18.0'],
      ['a fourth part', '18.0.0.0'],
      ['a pre-release tag', '18.0.0-beta'],
      ['letters', 'eighteen'],
    ])('must throw for %s', (_, value) => {
      expect(() => UnicodeVersion.of(value)).toThrow(
        new RangeError(`Invalid Unicode version: ${value}`)
      );
    });
  });

  describe('equals', () => {
    it.each([
      ['the same version', UnicodeVersion.of('18.0.0'), true],
      ['another version', UnicodeVersion.of('17.0.0'), false],
      ['its text', '18.0.0', false],
    ])('must compare with %s', (_, other, expected) => {
      expect(UnicodeVersion.of('18.0.0').equals(other)).toBe(expected);
    });
  });

  describe('[Equatable.symbol]', () => {
    it('must make a version Equatable', () => {
      expect(
        Equatable.equals<unknown>(
          UnicodeVersion.of('18.0.0'),
          UnicodeVersion.of('18.0.0')
        )
      ).toBe(true);
    });
  });

  describe('[Symbol.toPrimitive]', () => {
    it('must convert a version to its text', () => {
      expect(String(UnicodeVersion.of('18.0.0'))).toBe('18.0.0');
    });
  });
});
