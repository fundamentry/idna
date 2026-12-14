import { UnicodeScalarValue } from '@fundamentry/scalar';

import { JoinerViolation } from './JoinerViolation.js';
import { type Violation } from './Violation.js';

export class MisplacedZeroWidthNonJoinerViolation extends JoinerViolation {
  constructor(label: string) {
    super(
      label,
      subject =>
        `${subject} contains a zero width non-joiner (U+200C) that neither follows a virama nor stands between joining letters`
    );
  }

  override codePoint(): UnicodeScalarValue {
    return UnicodeScalarValue.of(0x200c);
  }

  override code(): Violation.Code {
    return 'C1';
  }
}
