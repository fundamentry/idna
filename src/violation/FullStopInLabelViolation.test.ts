import { describe, expect, it } from 'vitest';

import { UnicodeScalarValue } from '@fundamentry/scalar';

import { CharacterViolation } from './CharacterViolation.js';
import { FullStopInLabelViolation } from './FullStopInLabelViolation.js';

describe('FullStopInLabelViolation', () => {
  const violation = new FullStopInLabelViolation('a.b');

  it('must be a character violation', () => {
    expect(violation).toBeInstanceOf(CharacterViolation);
  });

  describe('codePoint', () => {
    it('must return the full stop', () => {
      expect(violation.codePoint()).toEqual(UnicodeScalarValue.of(0x2e));
    });
  });

  describe('toString', () => {
    it('must say that a full stop separates labels', () => {
      expect(violation.toString()).toBe(
        "the label 'a.b' contains '.' (U+002E), which can only separate labels"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('V5');
    });
  });
});
