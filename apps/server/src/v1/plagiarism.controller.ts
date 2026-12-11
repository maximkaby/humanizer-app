import { PLAGIARISM_MIN_WORDS } from '@humanizer/contract';
import { Body, Controller, HttpCode, Inject, Post, Req } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';

import { bodyPipe } from '../common/body.pipe';
import { ApiError } from '../errors';
import type { Provider } from '../providers/types';
import { countWords } from '../providers/zerogpt/text';
import { textSchema } from '../schemas';
import { AI_PROVIDER } from '../tokens';

const PlagiarismBody = bodyPipe((config) => z.object({ text: textSchema(config.maxTextChars) }));

@Controller('v1')
export class PlagiarismController {
  constructor(@Inject(AI_PROVIDER) private readonly provider: Provider) {}

  @Post('plagiarism')
  @HttpCode(200)
  check(@Body(PlagiarismBody) { text }: { text: string }, @Req() req: FastifyRequest) {
    // ZeroGPT rejects short texts but still bills the call, so check first.
    if (countWords(text) < PLAGIARISM_MIN_WORDS) {
      throw new ApiError(400, 'bad_request', `The text needs at least ${PLAGIARISM_MIN_WORDS} words.`);
    }
    req.log.info({ chars: text.length }, 'plagiarism');
    return this.provider.checkPlagiarism(text);
  }
}
