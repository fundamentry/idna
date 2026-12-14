import { Criterion } from './Criterion.js';

export abstract class BidiCriterion extends Criterion {
  override enabled({ checkBidi }: Criterion.Options): boolean {
    return checkBidi;
  }
}
