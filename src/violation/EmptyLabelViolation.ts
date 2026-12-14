import { LengthViolation } from './LengthViolation.js';
import { type Violation } from './Violation.js';

export class EmptyLabelViolation extends LengthViolation {
  constructor() {
    super('', () => 'a label is empty');
  }

  override code(): Violation.Code {
    return 'A4_2';
  }
}
