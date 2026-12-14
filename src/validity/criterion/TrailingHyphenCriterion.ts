import { TrailingHyphenViolation, type Violation } from '#project/violation';

import { Criterion } from './Criterion.js';

export class TrailingHyphenCriterion extends Criterion {
  override enabled({ checkHyphens }: Criterion.Options): boolean {
    return checkHyphens;
  }

  override violations(label: string): Violation[] {
    return label.endsWith('-') ? [new TrailingHyphenViolation(label)] : [];
  }
}
