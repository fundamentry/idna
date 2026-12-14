import { UnicodeScalarValue } from '@fundamentry/scalar';

import { Character } from '#project/unicode';

import { Mapping } from './Mapping.js';

export class TransitionalMapping extends Mapping {
  override map(input: string): string {
    return super.map(input).replace(/\P{Cs}/gu, item => {
      const character = Character.of(UnicodeScalarValue.of(item));

      return character.isDeviation() ? character.replacement() : item;
    });
  }
}
