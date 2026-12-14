import { describe, expect, it, vi } from 'vitest';

import { Success } from '@fundamentry/coproduct';
import { type Pipeline } from '@fundamentry/pipeline';

import { UnencodableLabelViolation } from '#project/violation';

import { Label } from '../Label.js';
import { type Verdict } from '../Verdict.js';

import { EncodingMiddleware } from './EncodingMiddleware.js';

describe('EncodingMiddleware', () => {
  const middleware = new EncodingMiddleware();

  describe('handle', () => {
    it.each([
      ['keep an ASCII label', ['de'], ['de'], []],
      ['encode a non-ASCII label', ['b\u{FC}cher'], ['xn--bcher-kva'], []],
      [
        'encode only the non-ASCII labels',
        ['b\u{FC}cher', 'de'],
        ['xn--bcher-kva', 'de'],
        [],
      ],
      ['keep an empty label', [''], [''], []],
      [
        'refuse a label with an unpaired surrogate',
        ['a\u{D800}'],
        ['a\u{D800}'],
        [new UnencodableLabelViolation('a\u{D800}')],
      ],
    ])('must %s', (_, texts, encoded, violations) => {
      const next = vi.fn<Pipeline.Handler<readonly Label[], Verdict>>(
        () => new Success('')
      );

      middleware.handle(texts.map(Label.of), next);

      const [labels = []] = next.mock.lastCall ?? [];

      expect(next).toHaveBeenCalledOnce();
      expect(labels.map(label => label.text())).toEqual(encoded);
      expect(labels.flatMap(label => label.violations())).toEqual(violations);
    });

    it('must return the verdict of the next handler', () => {
      const verdict = new Success('xn--bcher-kva');

      expect(middleware.handle([Label.of('b\u{FC}cher')], () => verdict)).toBe(
        verdict
      );
    });
  });
});
