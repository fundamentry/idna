import { UnnormalisedLabelViolation, type Violation } from '#project/violation';

import { Criterion } from './Criterion.js';

export class NormalisationCriterion extends Criterion {
  override violations(label: string): Violation[] {
    return label.normalize('NFC') === label
      ? []
      : [new UnnormalisedLabelViolation(label)];
  }
}
