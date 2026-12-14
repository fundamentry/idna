import { ReservedPrefixViolation, type Violation } from '#project/violation';

import { Criterion } from './Criterion.js';

export class ReservedPrefixCriterion extends Criterion {
  override violations(label: string): Violation[] {
    return label.startsWith('xn--') ? [new ReservedPrefixViolation(label)] : [];
  }
}
