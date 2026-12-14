import { type UnicodeScalarValue } from '@fundamentry/scalar';

export namespace Table {
  export interface Data {
    readonly version: string;
    readonly names: readonly string[];
    readonly runs: Readonly<Record<string, number>>;
  }
}

export class Table {
  readonly #starts: readonly number[];

  readonly #indexes: readonly number[];

  readonly #names: readonly string[];

  private constructor(
    starts: readonly number[],
    indexes: readonly number[],
    names: readonly string[]
  ) {
    this.#starts = starts;
    this.#indexes = indexes;
    this.#names = names;
  }

  static of(this: void, { names, runs }: Table.Data): Table {
    return new Table(Object.keys(runs).map(Number), Object.values(runs), names);
  }

  lookup(character: UnicodeScalarValue): string {
    const codePoint = character.value();

    let low = 0;
    let high = this.#starts.length - 1;

    while (low < high) {
      const middle = Math.ceil((low + high) / 2);

      if (codePoint < Number(this.#starts[middle])) high = middle - 1;
      else low = middle;
    }

    return String(this.#names[Number(this.#indexes[low])]);
  }
}
