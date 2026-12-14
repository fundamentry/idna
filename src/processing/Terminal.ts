import { Failure, Option, Success } from '@fundamentry/coproduct';

import { Criteria } from '#project/validity';

import { type Label } from './Label.js';
import { type Verdict } from './Verdict.js';

export class Terminal {
  readonly #criteria: Criteria;

  private constructor(criteria: Criteria) {
    this.#criteria = criteria;
  }

  static ascii(this: void, options: Criteria.Options): Terminal {
    return new Terminal(Criteria.dns(options));
  }

  static unicode(this: void): Terminal {
    return new Terminal(Criteria.none());
  }

  handle = (labels: readonly Label[]): Verdict => {
    const domain = labels.map(label => label.text()).join('.');
    const [first, ...rest] = [
      ...labels.flatMap(label => label.violations()),
      ...this.#criteria.violations(domain),
    ];

    return Option.from(first).match<Verdict>({
      onPresent: violation => new Failure([violation, ...rest]),
      onAbsent: () => new Success(domain),
    });
  };
}
