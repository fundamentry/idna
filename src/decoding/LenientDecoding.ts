import { type Violation } from '#project/violation';

import { Decoding } from './Decoding.js';

export class LenientDecoding extends Decoding {
  override malformed(): Violation[] {
    return [];
  }
}
