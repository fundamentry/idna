import { BidiViolation } from './BidiViolation.js';
import { type Violation } from './Violation.js';

export class MixedRightToLeftViolation extends BidiViolation {
  constructor(label: string) {
    super(
      label,
      subject =>
        `${subject} is right-to-left but contains characters that right-to-left labels do not allow`
    );
  }

  override code(): Violation.Code {
    return 'B2';
  }
}
