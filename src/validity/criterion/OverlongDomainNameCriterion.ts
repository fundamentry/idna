import {
  OverlongDomainNameViolation,
  type Violation,
} from '#project/violation';

import { Criterion } from './Criterion.js';

export class OverlongDomainNameCriterion extends Criterion {
  override enabled({ verifyDnsLength }: Criterion.Options): boolean {
    return verifyDnsLength;
  }

  override violations(text: string): Violation[] {
    const domain = text.replace(/\.$/, '');

    return domain.length > 253 ? [new OverlongDomainNameViolation(domain)] : [];
  }
}
