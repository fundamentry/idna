import { type Violation } from '#project/violation';

import {
  type Criterion,
  DisallowedCharacterCriterion,
  EmptyDomainNameCriterion,
  EmptyLabelCriterion,
  FullStopCriterion,
  HostnameCharacterCriterion,
  LeadingHyphenCriterion,
  LeadingMarkCriterion,
  LeftToRightEndingCriterion,
  MixedDigitsCriterion,
  MixedLeftToRightCriterion,
  MixedRightToLeftCriterion,
  NormalisationCriterion,
  OverlongDomainNameCriterion,
  OverlongLabelCriterion,
  ReservedPrefixCriterion,
  RightToLeftEndingCriterion,
  SurrogateCriterion,
  ThirdAndFourthHyphensCriterion,
  TrailingHyphenCriterion,
  UndeterminedDirectionCriterion,
  ZeroWidthJoinerCriterion,
  ZeroWidthNonJoinerCriterion,
} from './criterion/index.js';

export namespace Criteria {
  export type Options = Criterion.Options;
}

export class Criteria {
  readonly #criteria: readonly Criterion[];

  private constructor(criteria: readonly Criterion[]) {
    this.#criteria = criteria;
  }

  static validity(this: void, options: Criteria.Options): Criteria {
    return new Criteria(
      [
        new NormalisationCriterion(),
        new SurrogateCriterion(),
        new ThirdAndFourthHyphensCriterion(),
        new LeadingHyphenCriterion(),
        new TrailingHyphenCriterion(),
        new ReservedPrefixCriterion(),
        new FullStopCriterion(),
        new LeadingMarkCriterion(),
        new DisallowedCharacterCriterion(),
        new HostnameCharacterCriterion(),
        new ZeroWidthNonJoinerCriterion(),
        new ZeroWidthJoinerCriterion(),
      ].filter(criterion => criterion.enabled(options))
    );
  }

  static bidi(this: void, options: Criteria.Options): Criteria {
    return new Criteria(
      [
        new UndeterminedDirectionCriterion(),
        new MixedRightToLeftCriterion(),
        new RightToLeftEndingCriterion(),
        new MixedDigitsCriterion(),
        new MixedLeftToRightCriterion(),
        new LeftToRightEndingCriterion(),
      ].filter(criterion => criterion.enabled(options))
    );
  }

  static dns(this: void, options: Criteria.Options): Criteria {
    return new Criteria(
      [
        new EmptyDomainNameCriterion(),
        new OverlongDomainNameCriterion(),
        new EmptyLabelCriterion(),
        new OverlongLabelCriterion(),
      ].filter(criterion => criterion.enabled(options))
    );
  }

  static none(this: void): Criteria {
    return new Criteria([]);
  }

  violations(text: string): Violation[] {
    return this.#criteria.flatMap(criterion => criterion.violations(text));
  }
}
