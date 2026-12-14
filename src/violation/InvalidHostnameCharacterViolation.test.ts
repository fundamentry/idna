import { describe, expect, it } from 'vitest';

import { UnicodeScalarValue } from '@fundamentry/scalar';

import { CharacterViolation } from './CharacterViolation.js';
import { InvalidHostnameCharacterViolation } from './InvalidHostnameCharacterViolation.js';

describe('InvalidHostnameCharacterViolation', () => {
  const violation = new InvalidHostnameCharacterViolation(
    '_dmarc',
    UnicodeScalarValue.of(0x5f)
  );

  it('must be a character violation', () => {
    expect(violation).toBeInstanceOf(CharacterViolation);
  });

  describe('toString', () => {
    it('must say that hostnames do not allow the character', () => {
      expect(violation.toString()).toBe(
        "the label '_dmarc' contains '_' (U+005F), which hostnames do not allow"
      );
    });
  });

  describe('code', () => {
    it('must return the UTS #46 status code', () => {
      expect(violation.code()).toBe('U1');
    });
  });
});
