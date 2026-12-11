import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';

import { bodyPipe } from '../common/body.pipe';
import { AiProvider } from '../ai/ai-provider';
import { textSchema } from '../common/schemas';

const DetectBody = bodyPipe((config) => z.object({ text: textSchema(config.get('maxTextCharacters', { infer: true })) }));

@Controller('v1')
export class DetectController {
  constructor(private readonly ai: AiProvider) {}

  @Post('detect')
  @HttpCode(200)
  detect(@Body(DetectBody) { text }: { text: string }, @Req() request: FastifyRequest) {
    request.log.info({ characters: text.length }, 'detect');
    return this.ai.detect(text);
  }
}
