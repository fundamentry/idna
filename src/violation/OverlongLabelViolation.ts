import { LengthViolation } from './LengthViolation.js';
import { type Violation } from './Violation.js';

export class OverlongLabelViolation extends LengthViolation {
  constructor(label: string) {
    super(
      label,
      subject =>
        `${subject} is ${String(label.length)} characters long, but at most 63 are allowed`
    );
  }

  override code(): Violation.Code {
    return 'A4_2';
  }
}
