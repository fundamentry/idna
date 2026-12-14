import { describe, expect, it } from 'vitest';

import { Equatable } from '@fundamentry/trait';

import { Violation } from './Violation.js';

class First extends Violation {
  override code(): Violation.Code {
    return 'V1';
  }
}

class Second extends First {}

const is =
  (what: string) =>
  (subject: string): string =>
    `${subject} is ${what}`;

describe('Violation', () => {
  const violation = new First('<label>', is('<wrong>'));

  describe('text', () => {
    it('must return the label the violation is in', () => {
      expect(violation.text()).toBe('<label>');
    });
  });

  describe('equals', () => {
    it.each([
      ['the same label and message', '<label>', '<wrong>', true],
      ['another label', '<other>', '<wrong>', false],
      ['another message', '<label>', '<other>', false],
    ])('must compare a violation with %s', (_, label, message, expected) => {
      expect(violation.equals(new First(label, is(message)))).toBe(expected);
    });

    it('must not equal a violation of another class with the same values', () => {
      expect(violation.equals(new Second('<label>', is('<wrong>')))).toBe(
        false
      );
    });

    it('must not equal something else', () => {
      expect(violation.equals('<label>')).toBe(false);
    });
  });

  describe('toString', () => {
    it('must say what is wrong', () => {
      expect(violation.toString()).toBe("the label '<label>' is <wrong>");
    });
  });

  describe('[Equatable.symbol]', () => {
    it('must make a violation Equatable', () => {
      expect(Equatable.is(violation)).toBe(true);
    });

    it.each([
      ['<wrong>', true],
      ['<other>', false],
    ])('must compare with message %s through equals', (message, expected) => {
      expect(
        Equatable.equals(violation, new First('<label>', is(message)))
      ).toBe(expected);
    });
  });

  describe('[Symbol.toPrimitive]', () => {
    it('must convert a violation to what is wrong', () => {
      expect(violation[Symbol.toPrimitive]()).toBe(
        "the label '<label>' is <wrong>"
      );
    });
  });
});
