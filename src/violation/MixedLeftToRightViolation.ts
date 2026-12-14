import { BidiViolation } from './BidiViolation.js';
import { type Violation } from './Violation.js';

export class MixedLeftToRightViolation extends BidiViolation {
  constructor(label: string) {
    super(
      label,
      subject =>
        `${subject} is left-to-right but contains characters that left-to-right labels do not allow`
    );
  }

  override code(): Violation.Code {
    return 'B5';
  }
}
