import { READABILITY_LEVELS, type RewriteInput } from '@humanizer/contract';
import { Body, Controller, HttpCode, Inject, Post, Req } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';

import { bodyPipe } from '../common/body.pipe';
import type { Provider } from '../providers/types';
import { textSchema } from '../schemas';
import { AI_PROVIDER } from '../tokens';

const RewriteBody = bodyPipe((config) =>
  z.object({ text: textSchema(config.maxTextChars), readability: z.enum(READABILITY_LEVELS) }),
);

@Controller('v1')
export class RewriteController {
  constructor(@Inject(AI_PROVIDER) private readonly provider: Provider) {}

  @Post('humanize')
  @HttpCode(200)
  humanize(@Body(RewriteBody) input: RewriteInput, @Req() req: FastifyRequest) {
    req.log.info({ chars: input.text.length, readability: input.readability }, 'humanize');
    return this.provider.rewrite('humanize', input);
  }

  @Post('paraphrase')
  @HttpCode(200)
  paraphrase(@Body(RewriteBody) input: RewriteInput, @Req() req: FastifyRequest) {
    req.log.info({ chars: input.text.length, readability: input.readability }, 'paraphrase');
    return this.provider.rewrite('paraphrase', input);
  }
}
