import { describe, expect, it, vi } from 'vitest';

import { type Pipeline } from '@fundamentry/pipeline';

import { type Outcome } from '../Outcome.js';

import { NormalisationMiddleware } from './NormalisationMiddleware.js';

describe('NormalisationMiddleware', () => {
  const middleware = new NormalisationMiddleware();

  describe('handle', () => {
    it.each([
      ['compose a base and a combining mark', 'u\u{308}', '\u{FC}'],
      ['keep composed text', '\u{FC}', '\u{FC}'],
      ['reorder combining marks, then compose', 'a\u{302}\u{323}', '\u{1EAD}'],
      ['replace a singleton', '\u{212B}', '\u{C5}'],
      ['compose Hangul jamo', '\u{1100}\u{1161}', '\u{AC00}'],
      ['keep a compatibility character', '\u{FB01}', '\u{FB01}'],
      ['keep ASCII', 'example', 'example'],
    ])('must %s', (_, input, text) => {
      const next = vi.fn<Pipeline.Handler<string, Outcome>>();

      middleware.handle(input, next);

      expect(next).toHaveBeenCalledExactlyOnceWith(text);
    });
  });
});
