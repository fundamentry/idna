export namespace ConformanceCase {
  export interface Outcome {
    readonly value: string;
    readonly codes: readonly string[];
  }

  export interface Data {
    readonly source: string;
    readonly toUnicode: Outcome;
    readonly toAsciiNontransitional: Outcome;
    readonly toAsciiTransitional: Outcome;
  }
}

export class ConformanceCase {
  static readonly #compatibilityCodes = ['X4_2'];

  readonly #source: string;

  readonly #toUnicode: ConformanceCase.Outcome;

  readonly #toAsciiNontransitional: ConformanceCase.Outcome;

  readonly #toAsciiTransitional: ConformanceCase.Outcome;

  private constructor(
    source: string,
    toUnicode: ConformanceCase.Outcome,
    toAsciiNontransitional: ConformanceCase.Outcome,
    toAsciiTransitional: ConformanceCase.Outcome
  ) {
    this.#source = source;
    this.#toUnicode = toUnicode;
    this.#toAsciiNontransitional = toAsciiNontransitional;
    this.#toAsciiTransitional = toAsciiTransitional;
  }

  static of(this: void, columns: readonly string[]): ConformanceCase {
    const [
      source = '',
      unicode = '',
      unicodeStatus = '',
      nontransitional = '',
      nontransitionalStatus = '',
      transitional = '',
      transitionalStatus = '',
    ] = columns;
    const value = ConformanceCase.#unescape(source);
    const toUnicode = ConformanceCase.#outcome(
      { value, codes: [] },
      unicode,
      unicodeStatus
    );
    const toAsciiNontransitional = ConformanceCase.#outcome(
      toUnicode,
      nontransitional,
      nontransitionalStatus
    );
    const toAsciiTransitional = ConformanceCase.#outcome(
      toAsciiNontransitional,
      transitional,
      transitionalStatus
    );

    return new ConformanceCase(
      value,
      toUnicode,
      toAsciiNontransitional,
      toAsciiTransitional
    );
  }

  data(): ConformanceCase.Data {
    return {
      source: this.#source,
      toUnicode: this.#toUnicode,
      toAsciiNontransitional: this.#toAsciiNontransitional,
      toAsciiTransitional: this.#toAsciiTransitional,
    };
  }

  static #outcome(
    this: void,
    previous: ConformanceCase.Outcome,
    value: string,
    status: string
  ): ConformanceCase.Outcome {
    return {
      value: value === '' ? previous.value : ConformanceCase.#unescape(value),
      codes: status === '' ? previous.codes : ConformanceCase.#codes(status),
    };
  }

  static #unescape(this: void, column: string): string {
    return column === '""'
      ? ''
      : column.replace(
          /\\u([0-9A-F]{4})|\\x\{([0-9A-F]+)\}/g,
          (_: string, short?: string, long?: string) =>
            String.fromCodePoint(parseInt([short, long].join(''), 16))
        );
  }

  static #codes(this: void, column: string): readonly string[] {
    const codes = column
      .slice(1, -1)
      .split(',')
      .map(code => code.trim())
      .filter(
        code =>
          code !== '' && !ConformanceCase.#compatibilityCodes.includes(code)
      );

    return [...new Set(codes)].sort();
  }
}
