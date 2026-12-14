import { Equatable, type Stringable } from '@fundamentry/trait';

export class UnicodeVersion implements Equatable, Stringable {
  readonly #value: string;

  private constructor(value: string) {
    this.#value = value;
  }

  static of(this: void, value: string): UnicodeVersion {
    if (!/^\d+\.\d+\.\d+$/.test(value))
      throw new RangeError(`Invalid Unicode version: ${value}`);

    return new UnicodeVersion(value);
  }

  equals(other: unknown): boolean {
    return other instanceof UnicodeVersion && this.#value === other.#value;
  }

  toString(): string {
    return this.#value;
  }

  [Equatable.symbol](other: unknown): boolean {
    return this.equals(other);
  }

  [Symbol.toPrimitive](): string {
    return this.toString();
  }
}
