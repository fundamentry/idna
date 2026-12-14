import { Bootstring } from '@fundamentry/bootstring';
import { type Option } from '@fundamentry/coproduct';
import { Range } from '@fundamentry/range';
import {
  CodePoint,
  NonNegativeInteger,
  PositiveInteger,
  UnicodeScalarValue,
} from '@fundamentry/scalar';

export class Punycode {
  static readonly #bootstring = Bootstring.of({
    digits: UnicodeScalarValue.split('abcdefghijklmnopqrstuvwxyz0123456789'),
    threshold: Range.closed(
      NonNegativeInteger.of(1),
      NonNegativeInteger.of(26)
    ),
    skew: PositiveInteger.of(38),
    damping: PositiveInteger.of(700),
    initialBias: NonNegativeInteger.of(72),
    initialCodePoint: CodePoint.of(0x80),
    delimiter: UnicodeScalarValue.of('-'),
    caseInsensitive: true,
  });

  static encode(this: void, codePoints: readonly CodePoint[]): string {
    return Punycode.#bootstring.encode(codePoints);
  }

  static decode(this: void, encoded: string): Option<readonly CodePoint[]> {
    return Punycode.#bootstring
      .decode(encoded)
      .filter(codePoints =>
        codePoints.every(codePoint => codePoint.isUnicodeScalarValue())
      );
  }
}
