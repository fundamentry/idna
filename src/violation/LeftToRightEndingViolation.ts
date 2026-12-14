import { BidiViolation } from './BidiViolation.js';
import { type Violation } from './Violation.js';

export class LeftToRightEndingViolation extends BidiViolation {
  constructor(label: string) {
    super(
      label,
      subject =>
        `${subject} is left-to-right but does not end with a left-to-right letter or a European digit`
    );
  }

  override code(): Violation.Code {
    return 'B6';
  }
}
