import { describe, expect, it, vi } from 'vitest';

import { Failure, Success } from '@fundamentry/coproduct';
import { type Pipeline } from '@fundamentry/pipeline';

import { MalformedPunycodeViolation } from '#project/violation';

import { InvalidDomainName } from '../InvalidDomainName.js';
import { Label } from '../Label.js';
import { type Verdict } from '../Verdict.js';

import { NamingMiddleware } from './NamingMiddleware.js';

describe('NamingMiddleware', () => {
  const middleware = new NamingMiddleware();

  describe('handle', () => {
    it('must pass the labels on as they are', () => {
      const labels = [Label.of('a'), Label.of('b')];
      const next = vi.fn<Pipeline.Handler<readonly Label[], Verdict>>(
        () => new Success('a.b')
      );

      middleware.handle(labels, next);

      expect(next).toHaveBeenCalledOnce();
      expect(next.mock.lastCall?.[0]).toBe(labels);
    });

    it('must keep a success', () => {
      expect(
        middleware.handle(
          [Label.of('b\u{FC}cher')],
          () => new Success('xn--bcher-kva')
        )
      ).toBeSuccess('xn--bcher-kva');
    });

    it('must name a failure after the domain name it receives', () => {
      const violation = new MalformedPunycodeViolation('xn--0');

      expect(
        middleware.handle(
          [Label.of('b\u{FC}cher'), Label.of('xn--0')],
          () => new Failure([violation] as const)
        )
      ).toBeFailure(new InvalidDomainName('b\u{FC}cher.xn--0', [violation]));
    });
  });
});
