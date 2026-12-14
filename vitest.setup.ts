import { expect } from 'vitest';

import { type Brand } from '@fundamentry/brand';
import {
  Absent,
  Failure,
  type Option,
  Present,
  Success,
} from '@fundamentry/coproduct';
import { Equatable } from '@fundamentry/trait';

import { InvalidDomainName } from '#project/processing';

type Plain<V> = V extends Brand.Any ? Brand.Unbranded<V> : V;

type SuccessOf<T> = T extends Success<infer V> ? Plain<V> : never;

type FailureOf<T> = T extends Failure<infer E> ? E : never;

interface Outcome {
  readonly value: string;
  readonly codes: readonly string[];
}

declare module 'vitest' {
  interface Matchers<
    R extends void | Promise<void> = void | Promise<void>,
    T = unknown,
  > {
    toBeAbsent(): R;
    toBePresent(value: Option.Value<T>): R;
    toBeSuccess(value: SuccessOf<T>): R;
    toBeFailure(error: FailureOf<T>): R;
    toBeRejected(messages: readonly string[]): R;
    toConformTo(outcome: Outcome): R;
    toConformToAscii(outcome: Outcome): R;
  }
}

const messagesOf = (received: unknown): string[] | undefined => {
  const error: unknown =
    received instanceof Failure ? received.error() : undefined;

  return error instanceof InvalidDomainName
    ? error.violations().map(String)
    : undefined;
};

const outcomeOf = (received: unknown): Outcome | undefined => {
  if (received instanceof Success)
    return { value: String(received.value()), codes: [] };

  const error: unknown =
    received instanceof Failure ? received.error() : undefined;

  return error instanceof InvalidDomainName
    ? {
        value: error.domain(),
        codes: [
          ...new Set(error.violations().map(violation => violation.code())),
        ].sort(),
      }
    : undefined;
};

expect.addEqualityTesters([
  function equatables(left: unknown, right: unknown) {
    return Equatable.is(left) || Equatable.is(right)
      ? Equatable.equals<unknown>(left, right)
      : undefined;
  },
]);

expect.extend({
  toBeAbsent(received: unknown) {
    return {
      pass: received instanceof Absent,
      message: () =>
        `expected ${this.utils.printReceived(received)} ${this.isNot ? 'not ' : ''}to be absent`,
    };
  },
  toBePresent(received: unknown, value: unknown) {
    return {
      pass:
        received instanceof Present &&
        this.equals(received.value(), value, this.customTesters),
      message: () =>
        `expected ${this.utils.printReceived(received)} ${this.isNot ? 'not ' : ''}to be present with ${this.utils.printExpected(value)}`,
    };
  },
  toBeSuccess(received: unknown, value: unknown) {
    return {
      pass:
        received instanceof Success &&
        this.equals(received.value(), value, this.customTesters),
      message: () =>
        `expected ${this.utils.printReceived(received)} ${this.isNot ? 'not ' : ''}to be a success with ${this.utils.printExpected(value)}`,
    };
  },
  toBeFailure(received: unknown, error: unknown) {
    return {
      pass:
        received instanceof Failure &&
        this.equals(received.error(), error, this.customTesters),
      message: () =>
        `expected ${this.utils.printReceived(received)} ${this.isNot ? 'not ' : ''}to be a failure with ${this.utils.printExpected(error)}`,
    };
  },
  toBeRejected(received: unknown, messages: readonly string[]) {
    const actual = messagesOf(received);

    return {
      pass: this.equals(actual, messages),
      message: () =>
        `expected ${this.utils.printReceived(actual ?? received)} ${this.isNot ? 'not ' : ''}to be rejected with ${this.utils.printExpected(messages)}`,
    };
  },
  toConformTo(received: unknown, outcome: Outcome) {
    const actual = outcomeOf(received);

    return {
      pass: this.equals(actual, outcome),
      message: () =>
        `expected ${this.utils.printReceived(actual ?? received)} ${this.isNot ? 'not ' : ''}to conform to ${this.utils.printExpected(outcome)}`,
    };
  },
  toConformToAscii(received: unknown, outcome: Outcome) {
    const actual = outcomeOf(received);

    return {
      pass:
        outcome.codes.length > 0
          ? this.equals(actual?.codes, outcome.codes)
          : this.equals(actual, outcome),
      message: () =>
        `expected ${this.utils.printReceived(actual ?? received)} ${this.isNot ? 'not ' : ''}to conform to ${this.utils.printExpected(outcome)}`,
    };
  },
});
