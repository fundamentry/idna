import { type UnicodeVersion } from './UnicodeVersion.ts';

export namespace UnicodeFile {
  export interface Record {
    readonly first: number;
    readonly last: number;
    readonly fields: readonly string[];
  }
}

export class UnicodeFile {
  readonly #contents: string;

  private constructor(contents: string) {
    this.#contents = contents;
  }

  static of(this: void, contents: string): UnicodeFile {
    return new UnicodeFile(contents);
  }

  static async download(
    this: void,
    version: UnicodeVersion,
    path: string
  ): Promise<UnicodeFile> {
    const url = `https://www.unicode.org/Public/${String(version)}/${path}`;
    const response = await fetch(url);

    if (!response.ok)
      throw new Error(
        `Unicode download failed: ${String(response.status)} for ${url}`
      );

    const file = UnicodeFile.of(await response.text());

    if (!file.isOfVersion(version))
      throw new Error(
        `Unicode file ${path} is not of version ${String(version)}`
      );

    return file;
  }

  isOfVersion(version: UnicodeVersion): boolean {
    return (
      /^# (?:Version: |\S+-)(\d+\.\d+\.\d+)/m.exec(this.#contents)?.[1] ===
      String(version)
    );
  }

  rows(): string[][] {
    return this.#lines(/^([^#\s][^#]*)/);
  }

  records(): UnicodeFile.Record[] {
    return [...this.#lines(/^# @missing: (.*)$/), ...this.rows()].map(fields =>
      UnicodeFile.#record(fields)
    );
  }

  #lines(pattern: RegExp): string[][] {
    return this.#contents
      .split('\n')
      .map(line => pattern.exec(line)?.[1])
      .filter(content => content !== undefined)
      .map(content => content.split(';').map(field => field.trim()));
  }

  static #record(
    this: void,
    [range = '', ...fields]: readonly string[]
  ): UnicodeFile.Record {
    const [first = 0, last = first] = range
      .split('..')
      .map(codePoint => parseInt(codePoint, 16));

    return { first, last, fields };
  }
}
