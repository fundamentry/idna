import { type Result } from '@fundamentry/coproduct';

import { type Violation } from '#project/violation';

export type Verdict = Result<string, readonly [Violation, ...Violation[]]>;
