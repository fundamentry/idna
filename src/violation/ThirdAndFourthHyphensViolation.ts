import { HyphenViolation } from './HyphenViolation.js';
import { type Violation } from './Violation.js';

export class ThirdAndFourthHyphensViolation extends HyphenViolation {
  constructor(label: string) {
    super(
      label,
      subject => `${subject} has hyphens in the third and fourth positions`
    );
  }

  override code(): Violation.Code {
    return 'V2';
  }
}
