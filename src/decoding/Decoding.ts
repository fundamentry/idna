import { MalformedPunycodeViolation, type Violation } from '#project/violation';

export class Decoding {
  malformed(label: string): Violation[] {
    return [new MalformedPunycodeViolation(label)];
  }
}
