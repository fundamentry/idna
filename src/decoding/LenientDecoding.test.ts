import { describe, expect, it } from 'vitest';

import { LenientDecoding } from './LenientDecoding.js';

describe('LenientDecoding', () => {
  describe('malformed', () => {
    it('must accept the label', () => {
      expect(new LenientDecoding().malformed()).toEqual([]);
    });
  });
});
