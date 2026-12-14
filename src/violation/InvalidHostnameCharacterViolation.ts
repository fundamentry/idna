import { type UnicodeScalarValue } from '@fundamentry/scalar';

import { CharacterViolation } from './CharacterViolation.js';
import { type Violation } from './Violation.js';

export class InvalidHostnameCharacterViolation extends CharacterViolation {
  constructor(label: string, codePoint: UnicodeScalarValue) {
    super(
      label,
      codePoint,
      (subject, character) =>
        `${subject} contains ${character}, which hostnames do not allow`
    );
  }

  override code(): Violation.Code {
    return 'U1';
  }
}
