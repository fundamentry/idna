import { HyphenViolation } from './HyphenViolation.js';
import { type Violation } from './Violation.js';

export class LeadingHyphenViolation extends HyphenViolation {
  constructor(label: string) {
    super(label, subject => `${subject} begins with a hyphen`);
  }

  override code(): Violation.Code {
    return 'V3';
  }
}
