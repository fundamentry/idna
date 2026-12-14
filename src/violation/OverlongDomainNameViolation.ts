import { LengthViolation } from './LengthViolation.js';
import { type Violation } from './Violation.js';

export class OverlongDomainNameViolation extends LengthViolation {
  constructor(domain: string) {
    super(
      domain,
      () =>
        `the domain name is ${String(domain.length)} characters long, but at most 253 are allowed`
    );
  }

  override code(): Violation.Code {
    return 'A4_1';
  }
}
