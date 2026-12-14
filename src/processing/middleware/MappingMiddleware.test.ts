import { describe, expect, it, vi } from 'vitest';

import { type Pipeline } from '@fundamentry/pipeline';

import { type Outcome } from '../Outcome.js';

import { MappingMiddleware } from './MappingMiddleware.js';

describe('MappingMiddleware', () => {
  describe('handle', () => {
    describe('without transitionalProcessing', () => {
      const middleware = new MappingMiddleware({
        transitionalProcessing: false,
      });

      it.each([
        ['lower upper case', 'DE', 'de'],
        ['map a fullwidth full stop', 'a\u{FF0E}b', 'a.b'],
        ['remove an ignored character', 'a\u{AD}b', 'ab'],
        ['keep sharp s', 'fa\u{DF}', 'fa\u{DF}'],
        ['keep final sigma', '\u{3C2}', '\u{3C2}'],
        ['keep a zero width joiner', 'a\u{200D}b', 'a\u{200D}b'],
        ['keep a zero width non-joiner', 'a\u{200C}b', 'a\u{200C}b'],
        ['map capital sharp s to sharp s', '\u{1E9E}', '\u{DF}'],
      ])('must %s', (_, input, text) => {
        const next = vi.fn<Pipeline.Handler<string, Outcome>>();

        middleware.handle(input, next);

        expect(next).toHaveBeenCalledExactlyOnceWith(text);
      });
    });

    describe('with transitionalProcessing', () => {
      const middleware = new MappingMiddleware({
        transitionalProcessing: true,
      });

      it.each([
        ['lower upper case', 'DE', 'de'],
        ['map sharp s', 'fa\u{DF}', 'fass'],
        ['map final sigma', '\u{3C2}', '\u{3C3}'],
        ['remove a zero width joiner', 'a\u{200D}b', 'ab'],
        ['remove a zero width non-joiner', 'a\u{200C}b', 'ab'],
        ['map capital sharp s', '\u{1E9E}', 'ss'],
      ])('must %s', (_, input, text) => {
        const next = vi.fn<Pipeline.Handler<string, Outcome>>();

        middleware.handle(input, next);

        expect(next).toHaveBeenCalledExactlyOnceWith(text);
      });
    });
  });
});
