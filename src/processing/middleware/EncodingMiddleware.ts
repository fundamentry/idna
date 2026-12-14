import { type Middleware, type Pipeline } from '@fundamentry/pipeline';

import { type Label } from '../Label.js';
import { type Verdict } from '../Verdict.js';

export class EncodingMiddleware implements Middleware<
  readonly Label[],
  Verdict
> {
  handle = (
    labels: readonly Label[],
    next: Pipeline.Handler<readonly Label[], Verdict>
  ): Verdict => next(labels.map(label => label.encoded()));
}
