import { describe, expect, it, vi } from 'vitest';

import { type Pipeline } from '@fundamentry/pipeline';

import { type Label } from '../Label.js';
import { type Outcome } from '../Outcome.js';

import { BreakingMiddleware } from './BreakingMiddleware.js';

describe('BreakingMiddleware', () => {
  const middleware = new BreakingMiddleware();

  describe('handle', () => {
    it.each([
      ['a single label', 'a', ['a']],
      ['labels between full stops', 'a.b.c', ['a', 'b', 'c']],
      ['empty labels', '.a.', ['', 'a', '']],
      ['nothing but a full stop', '.', ['', '']],
      ['the empty string into an empty label', '', ['']],
      ['only at a full stop', 'a\u{3002}b', ['a\u{3002}b']],
    ])('must break %s', (_, input, texts) => {
      const next = vi.fn<Pipeline.Handler<readonly Label[], Outcome>>();

      middleware.handle(input, next);

      const [labels = []] = next.mock.lastCall ?? [];

      expect(next).toHaveBeenCalledOnce();
      expect(labels.map(label => label.text())).toEqual(texts);
      expect(labels.flatMap(label => label.violations())).toEqual([]);
    });
  });
});
