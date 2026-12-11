import { Body, Controller, HttpCode, Inject, Post, Req } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';

import { bodyPipe } from '../common/body.pipe';
import type { Provider } from '../providers/types';
import { textSchema } from '../schemas';
import { AI_PROVIDER } from '../tokens';

const DetectBody = bodyPipe((config) => z.object({ text: textSchema(config.maxTextChars) }));

@Controller('v1')
export class DetectController {
  constructor(@Inject(AI_PROVIDER) private readonly provider: Provider) {}

  @Post('detect')
  @HttpCode(200)
  detect(@Body(DetectBody) { text }: { text: string }, @Req() req: FastifyRequest) {
    req.log.info({ chars: text.length }, 'detect');
    return this.provider.detect(text);
  }
}
