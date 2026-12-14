import { EmptyLabelViolation, type Violation } from '#project/violation';

import { Criterion } from './Criterion.js';

export class EmptyLabelCriterion extends Criterion {
  override enabled({ verifyDnsLength }: Criterion.Options): boolean {
    return verifyDnsLength;
  }

  override violations(text: string): Violation[] {
    return text
      .split('.')
      .filter(label => label === '')
      .map(() => new EmptyLabelViolation());
  }
}
