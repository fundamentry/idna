import { BidiViolation } from './BidiViolation.js';
import { type Violation } from './Violation.js';

export class RightToLeftEndingViolation extends BidiViolation {
  constructor(label: string) {
    super(
      label,
      subject =>
        `${subject} is right-to-left but does not end with a right-to-left letter or a digit`
    );
  }

  override code(): Violation.Code {
    return 'B3';
  }
}
