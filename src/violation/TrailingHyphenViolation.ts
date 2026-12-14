import { HyphenViolation } from './HyphenViolation.js';
import { type Violation } from './Violation.js';

export class TrailingHyphenViolation extends HyphenViolation {
  constructor(label: string) {
    super(label, subject => `${subject} ends with a hyphen`);
  }

  override code(): Violation.Code {
    return 'V3';
  }
}
