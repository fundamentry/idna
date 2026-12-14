import { Violation } from './Violation.js';

export class UnnormalisedLabelViolation extends Violation {
  constructor(label: string) {
    super(
      label,
      subject => `${subject} is not in Unicode Normalization Form C`
    );
  }

  override code(): Violation.Code {
    return 'V1';
  }
}
