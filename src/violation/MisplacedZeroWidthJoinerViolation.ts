import { UnicodeScalarValue } from '@fundamentry/scalar';

import { JoinerViolation } from './JoinerViolation.js';
import { type Violation } from './Violation.js';

export class MisplacedZeroWidthJoinerViolation extends JoinerViolation {
  constructor(label: string) {
    super(
      label,
      subject =>
        `${subject} contains a zero width joiner (U+200D) that does not follow a virama`
    );
  }

  override codePoint(): UnicodeScalarValue {
    return UnicodeScalarValue.of(0x200d);
  }

  override code(): Violation.Code {
    return 'C2';
  }
}
