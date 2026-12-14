import { describe, expect, it } from 'vitest';

import { Surrogate } from '@fundamentry/scalar';

import { UnpairedSurrogateViolation } from '#project/violation';

import { SurrogateCriterion } from './SurrogateCriterion.js';

describe('SurrogateCriterion', () => {
  const criterion = new SurrogateCriterion();

  describe('violations', () => {
    it('must accept a surrogate pair', () => {
      expect(criterion.violations('a\u{1F600}')).toEqual([]);
    });

    it('must refuse each unpaired surrogate', () => {
      expect(criterion.violations('\u{D800}a\u{DC00}')).toEqual([
        new UnpairedSurrogateViolation(
          '\u{D800}a\u{DC00}',
          Surrogate.of(0xd800)
        ),
        new UnpairedSurrogateViolation(
          '\u{D800}a\u{DC00}',
          Surrogate.of(0xdc00)
        ),
      ]);
    });

    it('must report a repeated surrogate once', () => {
      expect(criterion.violations('\u{D800}a\u{D800}')).toEqual([
        new UnpairedSurrogateViolation(
          '\u{D800}a\u{D800}',
          Surrogate.of(0xd800)
        ),
      ]);
    });
  });
});
