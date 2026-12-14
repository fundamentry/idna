import {
  ThirdAndFourthHyphensViolation,
  type Violation,
} from '#project/violation';

import { Criterion } from './Criterion.js';

export class ThirdAndFourthHyphensCriterion extends Criterion {
  override enabled({ checkHyphens }: Criterion.Options): boolean {
    return checkHyphens;
  }

  override violations(label: string): Violation[] {
    return /^.{2}--/su.test(label)
      ? [new ThirdAndFourthHyphensViolation(label)]
      : [];
  }
}
