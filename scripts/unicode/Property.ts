import { CodePoint } from '@fundamentry/scalar';

import { type UnicodeVersion } from './UnicodeVersion.ts';

export class Property {
  readonly #names: readonly string[];

  readonly #values: Map<string, number>;

  readonly #indexes: Uint32Array;

  private constructor(names: readonly string[]) {
    this.#names = [...new Set(names)];
    this.#values = new Map(this.#names.map((name, index) => [name, index]));
    this.#indexes = new Uint32Array(0x10ffff + 1).fill(this.#names.length);
  }

  static of(this: void, names: readonly string[]): Property {
    return new Property(names);
  }

  alias(name: string, aliases: readonly string[]): void {
    const index = this.#index(name);

    aliases.forEach(alias => this.#values.set(alias, index));
  }

  assign(first: number, last: number, value: string): void {
    this.#indexes.fill(this.#index(value), first, last + 1);
  }

  json(version: UnicodeVersion): string {
    const unassigned = this.#indexes.indexOf(this.#names.length);

    if (unassigned !== -1)
      throw new Error(
        `Unassigned code point: ${CodePoint.of(unassigned).notation()}`
      );

    const data = {
      version: String(version),
      names: this.#names,
      runs: Object.fromEntries(this.#runs()),
    };

    return `${JSON.stringify(data, null, 2)}\n`;
  }

  #index(value: string): number {
    const index = this.#values.get(value);

    if (index === undefined)
      throw new Error(`Unknown property value: ${value}`);

    return index;
  }

  #runs(): (readonly [number, number])[] {
    return Array.from(this.#indexes.entries()).filter(
      ([codePoint, index]) =>
        codePoint === 0 || index !== this.#indexes[codePoint - 1]
    );
  }
}
