import { type UnicodeScalarValue } from '@fundamentry/scalar';

import { CharacterViolation } from './CharacterViolation.js';
import { type Violation } from './Violation.js';

export class DisallowedCharacterViolation extends CharacterViolation {
  constructor(label: string, codePoint: UnicodeScalarValue) {
    super(
      label,
      codePoint,
      (subject, character) =>
        `${subject} contains ${character}, which is not allowed in domain names`
    );
  }

  override code(): Violation.Code {
    return 'V7';
  }
}
