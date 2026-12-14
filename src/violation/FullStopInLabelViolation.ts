import { UnicodeScalarValue } from '@fundamentry/scalar';

import { CharacterViolation } from './CharacterViolation.js';
import { type Violation } from './Violation.js';

export class FullStopInLabelViolation extends CharacterViolation {
  constructor(label: string) {
    super(
      label,
      UnicodeScalarValue.of(0x2e),
      (subject, character) =>
        `${subject} contains ${character}, which can only separate labels`
    );
  }

  override code(): Violation.Code {
    return 'V5';
  }
}
