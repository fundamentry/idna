import { Character } from '#project/unicode';
import { MixedDigitsViolation, type Violation } from '#project/violation';

import { BidiCriterion } from './BidiCriterion.js';

export class MixedDigitsCriterion extends BidiCriterion {
  override violations(label: string): Violation[] {
    const characters = Character.all(label);
    const mixed =
      characters[0]?.isStronglyRightToLeft() &&
      characters.some(character => character.isEuropeanNumber()) &&
      characters.some(character => character.isArabicNumber());

    return mixed ? [new MixedDigitsViolation(label)] : [];
  }
}
