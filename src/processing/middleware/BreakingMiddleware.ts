import { type Middleware, type Pipeline } from '@fundamentry/pipeline';

import { Label } from '../Label.js';
import { type Outcome } from '../Outcome.js';

export class BreakingMiddleware implements Middleware<
  string,
  Outcome,
  readonly Label[],
  Outcome
> {
  handle = (
    input: string,
    next: Pipeline.Handler<readonly Label[], Outcome>
  ): Outcome => next(input.split('.').map(Label.of));
}
