import { PunycodeViolation } from './PunycodeViolation.js';
import { type Violation } from './Violation.js';

export class RedundantPunycodeViolation extends PunycodeViolation {
  constructor(label: string) {
    super(
      label,
      subject => `${subject} is ASCII, so it must not be encoded in Punycode`
    );
  }

  override code(): Violation.Code {
    return 'P4';
  }
}
