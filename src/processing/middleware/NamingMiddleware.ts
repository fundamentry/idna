import { type Middleware, type Pipeline } from '@fundamentry/pipeline';

import { InvalidDomainName } from '../InvalidDomainName.js';
import { type Label } from '../Label.js';
import { type Outcome } from '../Outcome.js';
import { type Verdict } from '../Verdict.js';

export class NamingMiddleware implements Middleware<
  readonly Label[],
  Outcome,
  readonly Label[],
  Verdict
> {
  handle = (
    labels: readonly Label[],
    next: Pipeline.Handler<readonly Label[], Verdict>
  ): Outcome =>
    next(labels).mapError(
      violations =>
        new InvalidDomainName(
          labels.map(label => label.text()).join('.'),
          violations
        )
    );
}
