import { type Middleware, type Pipeline } from '@fundamentry/pipeline';

import { Criteria } from '#project/validity';

import { type Label } from '../Label.js';
import { type Outcome } from '../Outcome.js';

export class BidiMiddleware implements Middleware<readonly Label[], Outcome> {
  readonly #criteria: Criteria;

  constructor(options: Criteria.Options) {
    this.#criteria = Criteria.bidi(options);
  }

  handle = (
    labels: readonly Label[],
    next: Pipeline.Handler<readonly Label[], Outcome>
  ): Outcome =>
    next(
      labels.some(label => label.isRightToLeft())
        ? labels.map(label => label.validated(this.#criteria))
        : labels
    );
}
