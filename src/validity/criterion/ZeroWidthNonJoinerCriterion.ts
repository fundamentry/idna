import { Character } from '#project/unicode';
import {
  MisplacedZeroWidthNonJoinerViolation,
  type Violation,
} from '#project/violation';

import { Criterion } from './Criterion.js';

export class ZeroWidthNonJoinerCriterion extends Criterion {
  override enabled({ checkJoiners }: Criterion.Options): boolean {
    return checkJoiners;
  }

  override violations(label: string): Violation[] {
    const characters = Character.all(label);
    const joining = characters.filter(character => !character.isTransparent());
    const placed = joining.every(
      (character, index) =>
        character.toString() !== '\u{200C}' ||
        characters[characters.indexOf(character) - 1]?.isVirama() ||
        (joining[index - 1]?.joinsFollowing() &&
          joining[index + 1]?.joinsPreceding())
    );

    return placed ? [] : [new MisplacedZeroWidthNonJoinerViolation(label)];
  }
}
