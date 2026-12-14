import { type UnicodeScalarValue } from '@fundamentry/scalar';

import { Violation } from './Violation.js';

export abstract class JoinerViolation extends Violation {
  abstract codePoint(): UnicodeScalarValue;
}
