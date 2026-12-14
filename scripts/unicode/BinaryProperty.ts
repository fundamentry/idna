import { type UnicodeVersion } from './UnicodeVersion.ts';

export class BinaryProperty {
  readonly #members: Uint8Array;

  private constructor() {
    this.#members = new Uint8Array(0x10ffff + 1);
  }

  static of(this: void): BinaryProperty {
    return new BinaryProperty();
  }

  add(first: number, last: number): void {
    this.#members.fill(1, first, last + 1);
  }

  json(version: UnicodeVersion): string {
    const data = {
      version: String(version),
      ranges: Object.fromEntries(this.#ranges()),
    };

    return `${JSON.stringify(data, null, 2)}\n`;
  }

  #ranges(): (readonly [number, number])[] {
    const members = Array.from(this.#members.keys()).filter(
      codePoint => this.#members[codePoint] === 1
    );
    const firsts = members.filter(
      codePoint => this.#members[codePoint - 1] !== 1
    );
    const lasts = members.filter(
      codePoint => this.#members[codePoint + 1] !== 1
    );

    return firsts.map((first, index) => [first, Number(lasts[index])]);
  }
}
