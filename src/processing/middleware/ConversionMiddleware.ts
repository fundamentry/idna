import { type Middleware, type Pipeline } from '@fundamentry/pipeline';

import { Decoding, LenientDecoding } from '#project/decoding';
import { Criteria } from '#project/validity';

import { type Label } from '../Label.js';
import { type Outcome } from '../Outcome.js';

export namespace ConversionMiddleware {
  export interface Options extends Criteria.Options {
    readonly ignoreInvalidPunycode: boolean;
  }
}

export class ConversionMiddleware implements Middleware<
  readonly Label[],
  Outcome
> {
  readonly #criteria: Criteria;

  readonly #decoding: Decoding;

  constructor(options: ConversionMiddleware.Options) {
    this.#criteria = Criteria.validity(options);
    this.#decoding = options.ignoreInvalidPunycode
      ? new LenientDecoding()
      : new Decoding();
  }

  handle = (
    labels: readonly Label[],
    next: Pipeline.Handler<readonly Label[], Outcome>
  ): Outcome =>
    next(labels.map(label => label.converted(this.#criteria, this.#decoding)));
}
