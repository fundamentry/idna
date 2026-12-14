import { Value } from '#project/value';

export namespace Violation {
  export type Code =
    | 'A3'
    | 'A4_1'
    | 'A4_2'
    | 'B1'
    | 'B2'
    | 'B3'
    | 'B4'
    | 'B5'
    | 'B6'
    | 'C1'
    | 'C2'
    | 'P4'
    | 'U1'
    | 'V1'
    | 'V2'
    | 'V3'
    | 'V4'
    | 'V5'
    | 'V6'
    | 'V7';
}

export abstract class Violation extends Value {
  readonly #text: string;

  readonly #message: string;

  constructor(text: string, message: (subject: string) => string) {
    super();

    this.#text = text;
    this.#message = message(`the label '${text}'`);
  }

  text(): string {
    return this.#text;
  }

  abstract code(): Violation.Code;

  override equals(other: unknown): boolean {
    return (
      other instanceof Violation &&
      other.constructor === this.constructor &&
      this.#text === other.#text &&
      this.#message === other.#message
    );
  }

  override toString(): string {
    return this.#message;
  }
}
