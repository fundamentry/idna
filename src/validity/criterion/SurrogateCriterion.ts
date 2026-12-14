import { Surrogate } from '@fundamentry/scalar';

import { UnpairedSurrogateViolation, type Violation } from '#project/violation';

import { Criterion } from './Criterion.js';

export class SurrogateCriterion extends Criterion {
  override violations(label: string): Violation[] {
    const values = new Set(
      Surrogate.unpaired(label).map(surrogate => surrogate.value())
    );

    return Array.from(
      values,
      value => new UnpairedSurrogateViolation(label, Surrogate.of(value))
    );
  }
}
