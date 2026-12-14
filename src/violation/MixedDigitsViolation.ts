import { BidiViolation } from './BidiViolation.js';
import { type Violation } from './Violation.js';

export class MixedDigitsViolation extends BidiViolation {
  constructor(label: string) {
    super(
      label,
      subject =>
        `${subject} is right-to-left but mixes European and Arabic-Indic digits`
    );
  }

  override code(): Violation.Code {
    return 'B4';
  }
}
