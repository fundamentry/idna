import { Character } from '#project/unicode';
import { LeadingMarkViolation, type Violation } from '#project/violation';

import { Criterion } from './Criterion.js';

export class LeadingMarkCriterion extends Criterion {
  override violations(label: string): Violation[] {
    const [first = ''] = label;

    return Character.all(first)
      .filter(character => character.isMark())
      .map(character => new LeadingMarkViolation(label, character.codePoint()));
  }
}
