import { CodePoint } from '@fundamentry/scalar';

import { type Decoding } from '#project/decoding';
import { Punycode } from '#project/punycode';
import { Character } from '#project/unicode';
import { type Criteria } from '#project/validity';
import {
  NonAsciiPunycodeViolation,
  RedundantPunycodeViolation,
  UnencodableLabelViolation,
  type Violation,
} from '#project/violation';

export class Label {
  static readonly #acePrefix = 'xn--';

  readonly #text: string;

  readonly #violations: readonly Violation[];

  private constructor(text: string, violations: readonly Violation[]) {
    this.#text = text;
    this.#violations = violations;
  }

  static of(this: void, text: string): Label {
    return new Label(text, []);
  }

  text(): string {
    return this.#text;
  }

  violations(): readonly Violation[] {
    return this.#violations;
  }

  isRightToLeft(): boolean {
    return Character.all(this.#text).some(
      character =>
        character.isStronglyRightToLeft() || character.isArabicNumber()
    );
  }

  converted(criteria: Criteria, decoding: Decoding): Label {
    if (!this.#text.startsWith(Label.#acePrefix))
      return this.validated(criteria);

    if (!this.#isAscii())
      return this.#with([new NonAsciiPunycodeViolation(this.#text)]);

    return Punycode.decode(this.#text.slice(Label.#acePrefix.length)).match({
      onPresent: codePoints => {
        const decoded = new Label(codePoints.join(''), this.#violations);
        const redundant = decoded.#isAscii()
          ? [new RedundantPunycodeViolation(decoded.#text)]
          : [];

        return decoded.#with(redundant).validated(criteria);
      },
      onAbsent: () => this.#with(decoding.malformed(this.#text)),
    });
  }

  validated(criteria: Criteria): Label {
    return this.#with(criteria.violations(this.#text));
  }

  encoded(): Label {
    if (this.#isAscii()) return this;

    return this.#text.isWellFormed()
      ? new Label(
          `${Label.#acePrefix}${Punycode.encode(CodePoint.split(this.#text))}`,
          this.#violations
        )
      : this.#with([new UnencodableLabelViolation(this.#text)]);
  }

  #with(violations: readonly Violation[]): Label {
    return new Label(this.#text, [...this.#violations, ...violations]);
  }

  #isAscii(): boolean {
    return /^\p{ASCII}*$/u.test(this.#text);
  }
}
