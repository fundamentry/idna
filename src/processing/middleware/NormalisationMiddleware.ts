import { type Middleware, type Pipeline } from '@fundamentry/pipeline';

import { type Outcome } from '../Outcome.js';

export class NormalisationMiddleware implements Middleware<string, Outcome> {
  handle = (input: string, next: Pipeline.Handler<string, Outcome>): Outcome =>
    next(input.normalize('NFC'));
}
