import { type Violation } from '#project/violation';

export namespace Criterion {
  export interface Options {
    readonly checkBidi: boolean;
    readonly checkHyphens: boolean;
    readonly checkJoiners: boolean;
    readonly useStd3AsciiRules: boolean;
    readonly verifyDnsLength: boolean;
  }
}

export abstract class Criterion {
  enabled(_: Criterion.Options): boolean {
    return true;
  }

  abstract violations(text: string): Violation[];
}
