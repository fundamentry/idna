import { type UnicodeScalarValue } from '@fundamentry/scalar';

import { Violation } from './Violation.js';

export abstract class CharacterViolation extends Violation {
  readonly #codePoint: UnicodeScalarValue;

  protected constructor(
    label: string,
    codePoint: UnicodeScalarValue,
    message: (subject: string, character: string) => string
  ) {
    super(label, subject =>
      message(
        subject,
        ['L', 'N', 'P', 'S'].includes(codePoint.category())
          ? `'${codePoint.toString()}' (${codePoint.notation()})`
          : codePoint.notation()
      )
    );

    this.#codePoint = codePoint;
  }

  codePoint(): UnicodeScalarValue {
    return this.#codePoint;
  }
}
