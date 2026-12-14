import { UnicodeScalarValue } from '@fundamentry/scalar';

import { Character } from '#project/unicode';
import {
  InvalidHostnameCharacterViolation,
  type Violation,
} from '#project/violation';

import { Criterion } from './Criterion.js';

export class HostnameCharacterCriterion extends Criterion {
  override enabled({ useStd3AsciiRules }: Criterion.Options): boolean {
    return useStd3AsciiRules;
  }

  override violations(label: string): Violation[] {
    const values = new Set(
      Character.all(label)
        .filter(
          character =>
            character.codePoint().isAscii() &&
            !/[a-z0-9-]/.test(character.toString())
        )
        .map(character => character.codePoint().value())
    );

    return Array.from(
      values,
      value =>
        new InvalidHostnameCharacterViolation(
          label,
          UnicodeScalarValue.of(value)
        )
    );
  }
}
