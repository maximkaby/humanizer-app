import { Inject, Injectable, type PipeTransform, type Type } from '@nestjs/common';
import type { z } from 'zod';

import type { Config } from '../config';
import { parseBody } from '../schemas';
import { CONFIG } from '../tokens';

/**
 * A Nest pipe for a zod body schema that depends on config (e.g. the text limit).
 * Use as `@Body(BodyPipe)`. Mismatches become 400, ApiErrors from the schema pass through.
 */
export function bodyPipe<T extends z.ZodType>(makeSchema: (config: Config) => T): Type<PipeTransform<unknown, z.output<T>>> {
  @Injectable()
  class BodyPipe implements PipeTransform<unknown, z.output<T>> {
    private readonly schema: T;

    constructor(@Inject(CONFIG) config: Config) {
      this.schema = makeSchema(config);
    }

    transform(value: unknown) {
      return parseBody(this.schema, value);
    }
  }
  return BodyPipe;
}
