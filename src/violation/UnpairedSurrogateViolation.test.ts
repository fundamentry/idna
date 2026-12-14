import { describe, expect, it } from 'vitest';

import { Surrogate } from '@fundamentry/scalar';

import { UnpairedSurrogateViolation } from './UnpairedSurrogateViolation.js';

describe('UnpairedSurrogateViolation', () => {
  const violation = new UnpairedSurrogateViolation(
    'a\uD900z',
    Surrogate.of(0xd900)
  );

  describe('surrogate', () => {
    it('must return the surrogate', () => {
      expect(violation.surrogate()).toEqual(Surrogate.of(0xd900));
    });
  });

  describe('toString', () => {
    it('must say which surrogate is unpaired', () => {
      expect(violation.toString()).toBe(
        "the label 'a\uD900z' contains an unpaired surrogate (U+D900)"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('V7');
    });
  });
});
