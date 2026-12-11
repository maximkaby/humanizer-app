import { Injectable, type PipeTransform, type Type } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { z } from 'zod';

import type { AppConfig } from '../config/app-config';
import { parseBody } from './schemas';

/**
 * A pipe for a zod body schema that depends on config (e.g. the text limit).
 * Use as `@Body(SomeBodyPipe)`. Mismatches become 400; ApiErrors from the schema pass through.
 */
export function bodyPipe<T extends z.ZodType>(
  makeSchema: (config: ConfigService<AppConfig, true>) => T,
): Type<PipeTransform<unknown, z.output<T>>> {
  @Injectable()
  class BodyPipe implements PipeTransform<unknown, z.output<T>> {
    private readonly schema: T;

    constructor(config: ConfigService<AppConfig, true>) {
      this.schema = makeSchema(config);
    }

    transform(value: unknown) {
      return parseBody(this.schema, value);
    }
  }
  return BodyPipe;
}
