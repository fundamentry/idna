import { UnicodeScalarValue } from '@fundamentry/scalar';

import { Character } from '#project/unicode';
import {
  DisallowedCharacterViolation,
  type Violation,
} from '#project/violation';

import { Criterion } from './Criterion.js';

export class DisallowedCharacterCriterion extends Criterion {
  override violations(label: string): Violation[] {
    const values = new Set(
      Character.all(label)
        .filter(character => !character.isAllowed())
        .map(character => character.codePoint().value())
    );

    return Array.from(
      values,
      value =>
        new DisallowedCharacterViolation(label, UnicodeScalarValue.of(value))
    );
  }
}
