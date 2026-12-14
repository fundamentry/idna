import { Character } from '#project/unicode';
import { MixedLeftToRightViolation, type Violation } from '#project/violation';

import { BidiCriterion } from './BidiCriterion.js';

export class MixedLeftToRightCriterion extends BidiCriterion {
  override violations(label: string): Violation[] {
    const characters = Character.all(label);
    const mixed =
      characters[0]?.isLeftToRight() &&
      characters.some(
        character =>
          character.isStronglyRightToLeft() ||
          character.isArabicNumber() ||
          character.isWhitespaceOrSeparator() ||
          character.isExplicitFormatting()
      );

    return mixed ? [new MixedLeftToRightViolation(label)] : [];
  }
}
