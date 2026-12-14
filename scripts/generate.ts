import { resolve } from 'node:path';

import { Generator } from './unicode/Generator.ts';
import { UnicodeVersion } from './unicode/UnicodeVersion.ts';

const root = resolve(import.meta.dirname, '..');
const version = UnicodeVersion.of(process.argv[2] ?? '');

await Generator.of(root, version).generate();
