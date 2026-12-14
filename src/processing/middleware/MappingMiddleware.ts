import { type Middleware, type Pipeline } from '@fundamentry/pipeline';

import { Mapping, TransitionalMapping } from '#project/mapping';

import { type Outcome } from '../Outcome.js';

export namespace MappingMiddleware {
  export interface Options {
    readonly transitionalProcessing: boolean;
  }
}

export class MappingMiddleware implements Middleware<string, Outcome> {
  readonly #mapping: Mapping;

  constructor({ transitionalProcessing }: MappingMiddleware.Options) {
    this.#mapping = transitionalProcessing
      ? new TransitionalMapping()
      : new Mapping();
  }

  handle = (input: string, next: Pipeline.Handler<string, Outcome>): Outcome =>
    next(this.#mapping.map(input));
}
