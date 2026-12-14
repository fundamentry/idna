import { PunycodeViolation } from './PunycodeViolation.js';
import { type Violation } from './Violation.js';

export class UnencodableLabelViolation extends PunycodeViolation {
  constructor(label: string) {
    super(label, subject => `${subject} cannot be converted to Punycode`);
  }

  override code(): Violation.Code {
    return 'A3';
  }
}
