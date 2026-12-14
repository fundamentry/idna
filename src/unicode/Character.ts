import { Range, RangeSet } from '@fundamentry/range';
import { UnicodeScalarValue } from '@fundamentry/scalar';
import { type Stringable } from '@fundamentry/trait';

import bidiClasses from './data/bidi-classes.json' with { type: 'json' };
import joiningTypes from './data/joining-types.json' with { type: 'json' };
import marks from './data/marks.json' with { type: 'json' };
import replacements from './data/replacements.json' with { type: 'json' };
import statuses from './data/statuses.json' with { type: 'json' };
import viramas from './data/viramas.json' with { type: 'json' };
import { Table } from './Table.js';

export class Character implements Stringable {
  static readonly #statuses = Table.of(statuses);

  static readonly #replacements = Table.of(replacements);

  static readonly #bidiClasses = Table.of(bidiClasses);

  static readonly #joiningTypes = Table.of(joiningTypes);

  static readonly #marks = RangeSet.from(
    Object.entries(marks.ranges).map(([first, last]) =>
      Range.closed(
        UnicodeScalarValue.of(Number(first)),
        UnicodeScalarValue.of(last)
      )
    )
  );

  static readonly #viramas = RangeSet.from(
    Object.entries(viramas.ranges).map(([first, last]) =>
      Range.closed(
        UnicodeScalarValue.of(Number(first)),
        UnicodeScalarValue.of(last)
      )
    )
  );

  readonly #codePoint: UnicodeScalarValue;

  private constructor(codePoint: UnicodeScalarValue) {
    this.#codePoint = codePoint;
  }

  static of(this: void, codePoint: UnicodeScalarValue): Character {
    return new Character(codePoint);
  }

  static all(this: void, text: string): Character[] {
    return Array.from(text)
      .filter(character => character.isWellFormed())
      .map(character => Character.of(UnicodeScalarValue.of(character)));
  }

  codePoint(): UnicodeScalarValue {
    return this.#codePoint;
  }

  status(): string {
    return Character.#statuses.lookup(this.#codePoint);
  }

  replacement(): string {
    return Character.#replacements.lookup(this.#codePoint);
  }

  mapped(): string {
    const status = this.status();

    return status === 'mapped' || status === 'ignored'
      ? this.replacement()
      : this.toString();
  }

  isDeviation(): boolean {
    return this.status() === 'deviation';
  }

  isAllowed(): boolean {
    const status = this.status();

    return status === 'valid' || status === 'deviation';
  }

  bidiClass(): string {
    return Character.#bidiClasses.lookup(this.#codePoint);
  }

  isLeftToRight(): boolean {
    return this.bidiClass() === 'L';
  }

  isStronglyRightToLeft(): boolean {
    const bidiClass = this.bidiClass();

    return bidiClass === 'R' || bidiClass === 'AL';
  }

  isEuropeanNumber(): boolean {
    return this.bidiClass() === 'EN';
  }

  isArabicNumber(): boolean {
    return this.bidiClass() === 'AN';
  }

  isNonspacingMark(): boolean {
    return this.bidiClass() === 'NSM';
  }

  isWhitespaceOrSeparator(): boolean {
    return ['B', 'S', 'WS'].includes(this.bidiClass());
  }

  isExplicitFormatting(): boolean {
    return [
      'LRE',
      'LRO',
      'RLE',
      'RLO',
      'PDF',
      'LRI',
      'RLI',
      'FSI',
      'PDI',
    ].includes(this.bidiClass());
  }

  joiningType(): string {
    return Character.#joiningTypes.lookup(this.#codePoint);
  }

  isTransparent(): boolean {
    return this.joiningType() === 'T';
  }

  joinsFollowing(): boolean {
    const joiningType = this.joiningType();

    return joiningType === 'L' || joiningType === 'D';
  }

  joinsPreceding(): boolean {
    const joiningType = this.joiningType();

    return joiningType === 'R' || joiningType === 'D';
  }

  isMark(): boolean {
    return Character.#marks.contains(this.#codePoint);
  }

  isVirama(): boolean {
    return Character.#viramas.contains(this.#codePoint);
  }

  toString(): string {
    return this.#codePoint.toString();
  }

  [Symbol.toPrimitive](): string {
    return this.toString();
  }
}
