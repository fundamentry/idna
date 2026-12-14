import { LeadingHyphenViolation, type Violation } from '#project/violation';

import { Criterion } from './Criterion.js';

export class LeadingHyphenCriterion extends Criterion {
  override enabled({ checkHyphens }: Criterion.Options): boolean {
    return checkHyphens;
  }

  override violations(label: string): Violation[] {
    return label.startsWith('-') ? [new LeadingHyphenViolation(label)] : [];
  }
}
