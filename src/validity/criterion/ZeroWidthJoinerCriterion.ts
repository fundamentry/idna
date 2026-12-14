import { Character } from '#project/unicode';
import {
  MisplacedZeroWidthJoinerViolation,
  type Violation,
} from '#project/violation';

import { Criterion } from './Criterion.js';

export class ZeroWidthJoinerCriterion extends Criterion {
  override enabled({ checkJoiners }: Criterion.Options): boolean {
    return checkJoiners;
  }

  override violations(label: string): Violation[] {
    const characters = Character.all(label);
    const placed = characters.every(
      (character, index) =>
        character.toString() !== '\u{200D}' || characters[index - 1]?.isVirama()
    );

    return placed ? [] : [new MisplacedZeroWidthJoinerViolation(label)];
  }
}
