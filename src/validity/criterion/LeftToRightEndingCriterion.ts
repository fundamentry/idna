import { Character } from '#project/unicode';
import { LeftToRightEndingViolation, type Violation } from '#project/violation';

import { BidiCriterion } from './BidiCriterion.js';

export class LeftToRightEndingCriterion extends BidiCriterion {
  override violations(label: string): Violation[] {
    const characters = Character.all(label);
    const end = characters.findLastIndex(
      character => character.isLeftToRight() || character.isEuropeanNumber()
    );
    const misended =
      characters[0]?.isLeftToRight() &&
      characters
        .slice(end + 1)
        .some(character => !character.isNonspacingMark());

    return misended ? [new LeftToRightEndingViolation(label)] : [];
  }
}
