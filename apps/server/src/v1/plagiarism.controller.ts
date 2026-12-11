import { PLAGIARISM_MIN_WORDS } from '@humanizer/contract';
import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';

import { bodyPipe } from '../common/body.pipe';
import { ApiError } from '../common/api-error';
import { AiProvider } from '../ai/ai-provider';
import { countWords } from '../common/text';
import { textSchema } from '../common/schemas';

const PlagiarismBody = bodyPipe((config) => z.object({ text: textSchema(config.get('maxTextCharacters', { infer: true })) }));

@Controller('v1')
export class PlagiarismController {
  constructor(private readonly ai: AiProvider) {}

  @Post('plagiarism')
  @HttpCode(200)
  check(@Body(PlagiarismBody) { text }: { text: string }, @Req() request: FastifyRequest) {
    // ZeroGPT rejects short texts but still bills the call, so check first.
    if (countWords(text) < PLAGIARISM_MIN_WORDS) {
      throw new ApiError(400, 'bad_request', `The text needs at least ${PLAGIARISM_MIN_WORDS} words.`);
    }
    request.log.info({ characters: text.length }, 'plagiarism');
    return this.ai.checkPlagiarism(text);
  }
}
