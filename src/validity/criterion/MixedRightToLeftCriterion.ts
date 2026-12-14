import { Character } from '#project/unicode';
import { MixedRightToLeftViolation, type Violation } from '#project/violation';

import { BidiCriterion } from './BidiCriterion.js';

export class MixedRightToLeftCriterion extends BidiCriterion {
  override violations(label: string): Violation[] {
    const characters = Character.all(label);
    const mixed =
      characters[0]?.isStronglyRightToLeft() &&
      characters.some(
        character =>
          character.isLeftToRight() ||
          character.isWhitespaceOrSeparator() ||
          character.isExplicitFormatting()
      );

    return mixed ? [new MixedRightToLeftViolation(label)] : [];
  }
}
