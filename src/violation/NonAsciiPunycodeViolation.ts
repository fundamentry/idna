import { PunycodeViolation } from './PunycodeViolation.js';
import { type Violation } from './Violation.js';

export class NonAsciiPunycodeViolation extends PunycodeViolation {
  constructor(label: string) {
    super(
      label,
      subject =>
        `${subject} begins with 'xn--' but contains characters other than ASCII`
    );
  }

  override code(): Violation.Code {
    return 'P4';
  }
}
