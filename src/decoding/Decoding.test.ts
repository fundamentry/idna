import { describe, expect, it } from 'vitest';

import { MalformedPunycodeViolation } from '#project/violation';

import { Decoding } from './Decoding.js';

describe('Decoding', () => {
  describe('malformed', () => {
    it('must refuse the label', () => {
      expect(new Decoding().malformed('label')).toEqual([
        new MalformedPunycodeViolation('label'),
      ]);
    });
  });
});
