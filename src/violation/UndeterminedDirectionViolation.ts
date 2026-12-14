import { BidiViolation } from './BidiViolation.js';
import { type Violation } from './Violation.js';

export class UndeterminedDirectionViolation extends BidiViolation {
  constructor(label: string) {
    super(
      label,
      subject =>
        `${subject} begins with neither a left-to-right nor a right-to-left letter, although the domain name has right-to-left text`
    );
  }

  override code(): Violation.Code {
    return 'B1';
  }
}
