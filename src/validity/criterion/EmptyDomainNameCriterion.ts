import { EmptyDomainNameViolation, type Violation } from '#project/violation';

import { Criterion } from './Criterion.js';

export class EmptyDomainNameCriterion extends Criterion {
  override enabled({ verifyDnsLength }: Criterion.Options): boolean {
    return verifyDnsLength;
  }

  override violations(text: string): Violation[] {
    return text.replace(/\.$/, '') === ''
      ? [new EmptyDomainNameViolation()]
      : [];
  }
}
