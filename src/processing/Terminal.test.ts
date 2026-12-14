import { describe, expect, it } from 'vitest';

import { Criteria } from '#project/validity';
import {
  EmptyLabelViolation,
  LeadingHyphenViolation,
} from '#project/violation';

import { Label } from './Label.js';
import { Terminal } from './Terminal.js';

describe('Terminal', () => {
  const options: Criteria.Options = {
    checkBidi: false,
    checkHyphens: true,
    checkJoiners: false,
    useStd3AsciiRules: false,
    verifyDnsLength: true,
  };

  const criteria = Criteria.validity(options);

  describe('ascii', () => {
    const terminal = Terminal.ascii(options);

    describe('handle', () => {
      it('must succeed with the labels joined by full stops', () => {
        expect(terminal.handle([Label.of('a'), Label.of('b')])).toBeSuccess(
          'a.b'
        );
      });

      it('must refuse a domain name beyond the DNS limits', () => {
        expect(
          terminal.handle([Label.of('a'), Label.of(''), Label.of('b')])
        ).toBeFailure([new EmptyLabelViolation()]);
      });

      it('must report the violations of the labels before those of the DNS limits', () => {
        expect(
          terminal.handle([
            Label.of('-a').validated(criteria),
            Label.of(''),
            Label.of('b'),
          ])
        ).toBeFailure([
          new LeadingHyphenViolation('-a'),
          new EmptyLabelViolation(),
        ]);
      });

      it('must skip the DNS limits without verifyDnsLength', () => {
        expect(
          Terminal.ascii({ ...options, verifyDnsLength: false }).handle([
            Label.of('a'),
            Label.of(''),
          ])
        ).toBeSuccess('a.');
      });
    });
  });

  describe('unicode', () => {
    const terminal = Terminal.unicode();

    describe('handle', () => {
      it('must succeed with the labels joined by full stops', () => {
        expect(
          terminal.handle([Label.of('b\u{FC}cher'), Label.of('')])
        ).toBeSuccess('b\u{FC}cher.');
      });

      it('must fail with the violations of its labels', () => {
        expect(
          terminal.handle([Label.of('-a').validated(criteria), Label.of('b')])
        ).toBeFailure([new LeadingHyphenViolation('-a')]);
      });
    });
  });
});
