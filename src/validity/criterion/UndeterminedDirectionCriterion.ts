import { Character } from '#project/unicode';
import {
  UndeterminedDirectionViolation,
  type Violation,
} from '#project/violation';

import { BidiCriterion } from './BidiCriterion.js';

export class UndeterminedDirectionCriterion extends BidiCriterion {
  override violations(label: string): Violation[] {
    const [first] = Character.all(label);
    const undetermined =
      first !== undefined &&
      !first.isLeftToRight() &&
      !first.isStronglyRightToLeft();

    return undetermined ? [new UndeterminedDirectionViolation(label)] : [];
  }
}
