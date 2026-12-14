import { Brand } from '@fundamentry/brand';
import { type Result } from '@fundamentry/coproduct';
import { type Pipeline, Pipelines } from '@fundamentry/pipeline';

import {
  BidiMiddleware,
  BreakingMiddleware,
  ConversionMiddleware,
  EncodingMiddleware,
  type InvalidDomainName,
  MappingMiddleware,
  NamingMiddleware,
  NormalisationMiddleware,
  type Outcome,
  Terminal,
} from '#project/processing';

export namespace IDNA {
  export interface Options {
    readonly useStd3AsciiRules: boolean;
    readonly checkHyphens: boolean;
    readonly checkBidi: boolean;
    readonly checkJoiners: boolean;
    readonly transitionalProcessing: boolean;
    readonly verifyDnsLength: boolean;
    readonly ignoreInvalidPunycode: boolean;
  }

  export type ASCII = Brand.Branded<string, '@fundamentry/idna/ASCII'>;

  export type Unicode = Brand.Branded<string, '@fundamentry/idna/Unicode'>;
}

export class IDNA {
  readonly #ascii: Pipeline<string, Outcome>;

  readonly #unicode: Pipeline<string, Outcome>;

  private constructor(options: IDNA.Options) {
    const processing = Pipelines.onion<string, Outcome>()
      .use(new MappingMiddleware(options))
      .use(new NormalisationMiddleware())
      .use(new BreakingMiddleware())
      .use(new ConversionMiddleware(options))
      .use(new BidiMiddleware(options))
      .use(new NamingMiddleware());

    this.#ascii = processing
      .use(new EncodingMiddleware())
      .to(Terminal.ascii(options).handle);

    this.#unicode = processing.to(Terminal.unicode().handle);
  }

  static of(this: void, options: Partial<IDNA.Options> = {}): IDNA {
    return new IDNA({
      useStd3AsciiRules: false,
      checkHyphens: false,
      checkBidi: true,
      checkJoiners: true,
      transitionalProcessing: false,
      verifyDnsLength: false,
      ignoreInvalidPunycode: false,
      ...options,
    });
  }

  toASCII(domain: string): Result<IDNA.ASCII, InvalidDomainName> {
    return this.#ascii.run(domain).map(Brand.nominal<IDNA.ASCII>);
  }

  toUnicode(domain: string): Result<IDNA.Unicode, InvalidDomainName> {
    return this.#unicode.run(domain).map(Brand.nominal<IDNA.Unicode>);
  }
}
