import { describe, expect, it } from 'vitest';

import { Equatable } from '@fundamentry/trait';

import {
  LeadingHyphenViolation,
  MalformedPunycodeViolation,
} from '#project/violation';

import { InvalidDomainName } from './InvalidDomainName.js';

describe('InvalidDomainName', () => {
  const hyphen = new LeadingHyphenViolation('-a');
  const punycode = new MalformedPunycodeViolation('xn--a');
  const invalid = new InvalidDomainName('-a.xn--a', [hyphen, punycode]);

  describe('domain', () => {
    it('must return the domain name', () => {
      expect(invalid.domain()).toBe('-a.xn--a');
    });
  });

  describe('violations', () => {
    it('must return every violation', () => {
      expect(invalid.violations()).toEqual([hyphen, punycode]);
    });
  });

  describe('equals', () => {
    it.each([
      [
        'the same domain and violations',
        new InvalidDomainName('-a.xn--a', [hyphen, punycode]),
        true,
      ],
      [
        'another domain',
        new InvalidDomainName('-b.xn--a', [hyphen, punycode]),
        false,
      ],
      ['fewer violations', new InvalidDomainName('-a.xn--a', [hyphen]), false],
      [
        'other violations',
        new InvalidDomainName('-a.xn--a', [punycode, hyphen]),
        false,
      ],
      ['something else', '-a.xn--a', false],
    ])('must compare with %s', (_, other, expected) => {
      expect(invalid.equals(other)).toBe(expected);
    });
  });

  describe('[Equatable.symbol]', () => {
    it('must make an invalid domain Equatable', () => {
      expect(Equatable.is(invalid)).toBe(true);
    });

    it.each([
      ['-a.xn--a', true],
      ['-b.xn--a', false],
    ])('must compare with domain %s through equals', (domain, expected) => {
      expect(
        Equatable.equals(
          invalid,
          new InvalidDomainName(domain, [hyphen, punycode])
        )
      ).toBe(expected);
    });
  });

  describe('[Symbol.toPrimitive]', () => {
    it('must convert an invalid domain to its message', () => {
      expect(invalid[Symbol.toPrimitive]()).toBe(invalid.toString());
    });
  });

  describe('toString', () => {
    it('must name the domain and every violation', () => {
      expect(invalid.toString()).toBe(
        "Invalid domain name '-a.xn--a': the label '-a' begins with a hyphen; the label 'xn--a' is not valid Punycode"
      );
    });
  });
});
