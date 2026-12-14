import { LengthViolation } from './LengthViolation.js';
import { type Violation } from './Violation.js';

export class EmptyDomainNameViolation extends LengthViolation {
  constructor() {
    super('', () => 'the domain name is empty');
  }

  override code(): Violation.Code {
    return 'A4_1';
  }
}
