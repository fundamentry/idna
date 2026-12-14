import { Value } from '#project/value';
import { type Violation } from '#project/violation';

export class InvalidDomainName extends Value {
  readonly #domain: string;

  readonly #violations: readonly [Violation, ...Violation[]];

  constructor(
    domain: string,
    violations: readonly [Violation, ...Violation[]]
  ) {
    super();

    this.#domain = domain;
    this.#violations = violations;
  }

  domain(): string {
    return this.#domain;
  }

  violations(): readonly [Violation, ...Violation[]] {
    return this.#violations;
  }

  override equals(other: unknown): boolean {
    return (
      other instanceof InvalidDomainName &&
      this.#domain === other.#domain &&
      this.#violations.length === other.#violations.length &&
      this.#violations.every((violation, index) =>
        violation.equals(other.#violations[index])
      )
    );
  }

  override toString(): string {
    return `Invalid domain name '${this.#domain}': ${this.#violations.join('; ')}`;
  }
}
