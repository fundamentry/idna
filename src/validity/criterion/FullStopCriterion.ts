import { FullStopInLabelViolation, type Violation } from '#project/violation';

import { Criterion } from './Criterion.js';

export class FullStopCriterion extends Criterion {
  override violations(label: string): Violation[] {
    return label.includes('.') ? [new FullStopInLabelViolation(label)] : [];
  }
}
