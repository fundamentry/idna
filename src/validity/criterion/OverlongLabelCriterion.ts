import { OverlongLabelViolation, type Violation } from '#project/violation';

import { Criterion } from './Criterion.js';

export class OverlongLabelCriterion extends Criterion {
  override enabled({ verifyDnsLength }: Criterion.Options): boolean {
    return verifyDnsLength;
  }

  override violations(text: string): Violation[] {
    return text
      .split('.')
      .filter(label => label.length > 63)
      .map(label => new OverlongLabelViolation(label));
  }
}
