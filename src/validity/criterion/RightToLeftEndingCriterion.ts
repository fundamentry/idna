import { Character } from '#project/unicode';
import { RightToLeftEndingViolation, type Violation } from '#project/violation';

import { BidiCriterion } from './BidiCriterion.js';

export class RightToLeftEndingCriterion extends BidiCriterion {
  override violations(label: string): Violation[] {
    const characters = Character.all(label);
    const end = characters.findLastIndex(
      character =>
        character.isStronglyRightToLeft() ||
        character.isEuropeanNumber() ||
        character.isArabicNumber()
    );
    const misended =
      characters[0]?.isStronglyRightToLeft() &&
      characters
        .slice(end + 1)
        .some(character => !character.isNonspacingMark());

    return misended ? [new RightToLeftEndingViolation(label)] : [];
  }
}
