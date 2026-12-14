import { UnicodeScalarValue } from '@fundamentry/scalar';

import { Character } from '#project/unicode';

export class Mapping {
  map(input: string): string {
    return input.replace(/\P{Cs}/gu, item =>
      Character.of(UnicodeScalarValue.of(item)).mapped()
    );
  }
}
