import { type Result } from '@fundamentry/coproduct';

import { type InvalidDomainName } from './InvalidDomainName.js';

export type Outcome = Result<string, InvalidDomainName>;
