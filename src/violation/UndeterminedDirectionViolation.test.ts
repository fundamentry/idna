import { describe, expect, it } from 'vitest';

import { BidiViolation } from './BidiViolation.js';
import { UndeterminedDirectionViolation } from './UndeterminedDirectionViolation.js';

describe('UndeterminedDirectionViolation', () => {
  const violation = new UndeterminedDirectionViolation('<label>');

  it('must be a bidi violation', () => {
    expect(violation).toBeInstanceOf(BidiViolation);
  });

  describe('toString', () => {
    it('must explain rule 1', () => {
      expect(violation.toString()).toBe(
        "the label '<label>' begins with neither a left-to-right nor a right-to-left letter, although the domain name has right-to-left text"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('B1');
    });
  });
});
