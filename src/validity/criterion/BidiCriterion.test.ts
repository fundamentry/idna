import { describe, expect, it } from 'vitest';

import { type Violation } from '#project/violation';

import { BidiCriterion } from './BidiCriterion.js';

describe('BidiCriterion', () => {
  class ExampleCriterion extends BidiCriterion {
    override violations(): Violation[] {
      return [];
    }
  }

  const criterion = new ExampleCriterion();

  describe('enabled', () => {
    it.each([true, false])('must follow checkBidi being %s', checkBidi => {
      expect(
        criterion.enabled({
          checkBidi,
          checkHyphens: !checkBidi,
          checkJoiners: !checkBidi,
          useStd3AsciiRules: !checkBidi,
          verifyDnsLength: !checkBidi,
        })
      ).toBe(checkBidi);
    });
  });
});
