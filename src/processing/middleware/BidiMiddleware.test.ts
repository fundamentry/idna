import { describe, expect, it, vi } from 'vitest';

import { type Pipeline } from '@fundamentry/pipeline';

import { type Criteria } from '#project/validity';
import { UndeterminedDirectionViolation } from '#project/violation';

import { Label } from '../Label.js';
import { type Outcome } from '../Outcome.js';

import { BidiMiddleware } from './BidiMiddleware.js';

describe('BidiMiddleware', () => {
  const options: Omit<Criteria.Options, 'checkBidi'> = {
    checkHyphens: false,
    checkJoiners: false,
    useStd3AsciiRules: false,
    verifyDnsLength: false,
  };

  describe('handle', () => {
    describe('with checkBidi', () => {
      const middleware = new BidiMiddleware({ ...options, checkBidi: true });

      it.each([
        [
          'check every label once any label is right-to-left',
          ['\u{5D0}', '1'],
          [new UndeterminedDirectionViolation('1')],
        ],
        ['accept a valid right-to-left label', ['\u{5D0}\u{5D1}'], []],
        ['leave labels without a right-to-left label', ['a', '1'], []],
      ])('must %s', (_, texts, violations) => {
        const next = vi.fn<Pipeline.Handler<readonly Label[], Outcome>>();

        middleware.handle(texts.map(Label.of), next);

        const [labels = []] = next.mock.lastCall ?? [];

        expect(next).toHaveBeenCalledOnce();
        expect(labels.map(label => label.text())).toEqual(texts);
        expect(labels.flatMap(label => label.violations())).toEqual(violations);
      });
    });

    describe('without checkBidi', () => {
      const middleware = new BidiMiddleware({ ...options, checkBidi: false });

      it('must leave a right-to-left domain name unchecked', () => {
        const next = vi.fn<Pipeline.Handler<readonly Label[], Outcome>>();

        middleware.handle([Label.of('\u{5D0}'), Label.of('1')], next);

        const [labels = []] = next.mock.lastCall ?? [];

        expect(next).toHaveBeenCalledOnce();
        expect(labels.flatMap(label => label.violations())).toEqual([]);
      });
    });
  });
});
