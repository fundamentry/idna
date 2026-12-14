import { type Surrogate } from '@fundamentry/scalar';

import { Violation } from './Violation.js';

export class UnpairedSurrogateViolation extends Violation {
  readonly #surrogate: Surrogate;

  constructor(label: string, surrogate: Surrogate) {
    super(
      label,
      subject =>
        `${subject} contains an unpaired surrogate (${surrogate.notation()})`
    );

    this.#surrogate = surrogate;
  }

  surrogate(): Surrogate {
    return this.#surrogate;
  }

  override code(): Violation.Code {
    return 'V7';
  }
}
