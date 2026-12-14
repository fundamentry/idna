import { Violation } from './Violation.js';

export class ReservedPrefixViolation extends Violation {
  constructor(label: string) {
    super(
      label,
      subject =>
        `${subject} begins with 'xn--', which is reserved for Punycode labels`
    );
  }

  override code(): Violation.Code {
    return 'V4';
  }
}
