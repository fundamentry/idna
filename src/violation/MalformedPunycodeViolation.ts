import { PunycodeViolation } from './PunycodeViolation.js';
import { type Violation } from './Violation.js';

export class MalformedPunycodeViolation extends PunycodeViolation {
  constructor(label: string) {
    super(label, subject => `${subject} is not valid Punycode`);
  }

  override code(): Violation.Code {
    return 'P4';
  }
}
