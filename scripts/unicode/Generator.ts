import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import { BinaryProperty } from './BinaryProperty.ts';
import { ConformanceCase } from './ConformanceCase.ts';
import { Property } from './Property.ts';
import { UnicodeFile } from './UnicodeFile.ts';
import { type UnicodeVersion } from './UnicodeVersion.ts';

export class Generator {
  readonly #root: string;

  readonly #version: UnicodeVersion;

  private constructor(root: string, version: UnicodeVersion) {
    this.#root = root;
    this.#version = version;
  }

  static of(this: void, root: string, version: UnicodeVersion): Generator {
    return new Generator(root, version);
  }

  async generate(): Promise<void> {
    await Promise.all([
      this.#statuses(),
      this.#replacements(),
      this.#conformance(),
      this.#enumerated('bidi-classes', 'DerivedBidiClass.txt', 'bc'),
      this.#enumerated('joining-types', 'DerivedJoiningType.txt', 'jt'),
      this.#binary('marks', 'DerivedGeneralCategory.txt', ['Mn', 'Mc', 'Me']),
      this.#binary('viramas', 'DerivedCombiningClass.txt', ['9']),
    ]);
  }

  async #statuses(): Promise<void> {
    const file = await this.#download('idna/IdnaMappingTable.txt');
    const property = Property.of([
      'valid',
      'ignored',
      'mapped',
      'deviation',
      'disallowed',
    ]);

    file
      .records()
      .forEach(({ first, last, fields: [status = ''] }) =>
        property.assign(first, last, status)
      );

    await this.#writeProperty('statuses', property);
  }

  async #replacements(): Promise<void> {
    const file = await this.#download('idna/IdnaMappingTable.txt');
    const records = file.records();
    const property = Property.of(
      records.map(({ fields: [, mapping = ''] }) => this.#replacement(mapping))
    );

    records.forEach(({ first, last, fields: [, mapping = ''] }) =>
      property.assign(first, last, this.#replacement(mapping))
    );

    await this.#writeProperty('replacements', property);
  }

  async #conformance(): Promise<void> {
    const file = await this.#download('idna/IdnaTestV2.txt');
    const data = {
      version: String(this.#version),
      cases: file.rows().map(columns => ConformanceCase.of(columns).data()),
    };

    await this.#write(
      'src/idna/IDNA.conformance.test.json',
      `${JSON.stringify(data, null, 2)}\n`
    );
  }

  async #enumerated(
    name: string,
    path: string,
    abbreviation: string
  ): Promise<void> {
    const [file, aliases] = await Promise.all([
      this.#download(`ucd/extracted/${path}`),
      this.#download('ucd/PropertyValueAliases.txt'),
    ]);
    const values = aliases
      .rows()
      .filter(([key]) => key === abbreviation)
      .map(([, ...names]) => names);
    const property = Property.of(values.map(([value = '']) => value));

    values.forEach(([value = '', ...others]) => property.alias(value, others));

    file
      .records()
      .forEach(({ first, last, fields: [value = ''] }) =>
        property.assign(first, last, value)
      );

    await this.#writeProperty(name, property);
  }

  async #binary(
    name: string,
    path: string,
    values: readonly string[]
  ): Promise<void> {
    const file = await this.#download(`ucd/extracted/${path}`);
    const property = BinaryProperty.of();

    file
      .records()
      .filter(({ fields: [value = ''] }) => values.includes(value))
      .forEach(({ first, last }) => property.add(first, last));

    await this.#writeProperty(name, property);
  }

  #replacement(mapping: string): string {
    return String.fromCodePoint(
      ...mapping
        .split(' ')
        .filter(Boolean)
        .map(codePoint => parseInt(codePoint, 16))
    );
  }

  #download(path: string): Promise<UnicodeFile> {
    return UnicodeFile.download(this.#version, path);
  }

  async #writeProperty(
    name: string,
    property: Property | BinaryProperty
  ): Promise<void> {
    await this.#write(
      `src/unicode/data/${name}.json`,
      property.json(this.#version)
    );
  }

  async #write(path: string, contents: string): Promise<void> {
    const file = resolve(this.#root, path);

    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, contents);
  }
}
