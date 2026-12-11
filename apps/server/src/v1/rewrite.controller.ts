import { READABILITY_LEVELS, type RewriteInput } from '@humanizer/contract';
import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';

import { bodyPipe } from '../common/body.pipe';
import { AiProvider } from '../ai/ai-provider';
import { textSchema } from '../common/schemas';

const RewriteBody = bodyPipe((config) =>
  z.object({ text: textSchema(config.get('maxTextCharacters', { infer: true })), readability: z.enum(READABILITY_LEVELS) }),
);

@Controller('v1')
export class RewriteController {
  constructor(private readonly ai: AiProvider) {}

  @Post('humanize')
  @HttpCode(200)
  humanize(@Body(RewriteBody) input: RewriteInput, @Req() request: FastifyRequest) {
    request.log.info({ characters: input.text.length, readability: input.readability }, 'humanize');
    return this.ai.rewrite('humanize', input);
  }

  @Post('paraphrase')
  @HttpCode(200)
  paraphrase(@Body(RewriteBody) input: RewriteInput, @Req() request: FastifyRequest) {
    request.log.info({ characters: input.text.length, readability: input.readability }, 'paraphrase');
    return this.ai.rewrite('paraphrase', input);
  }
}
