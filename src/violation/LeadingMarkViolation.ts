import { type UnicodeScalarValue } from '@fundamentry/scalar';

import { Violation } from './Violation.js';

export class LeadingMarkViolation extends Violation {
  readonly #codePoint: UnicodeScalarValue;

  constructor(label: string, codePoint: UnicodeScalarValue) {
    super(
      label,
      subject =>
        `${subject} begins with a combining mark (${codePoint.notation()})`
    );

    this.#codePoint = codePoint;
  }

  codePoint(): UnicodeScalarValue {
    return this.#codePoint;
  }

  override code(): Violation.Code {
    return 'V6';
  }
}
