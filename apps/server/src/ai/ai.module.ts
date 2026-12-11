import { Module } from '@nestjs/common';

import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { ZeroGptClient } from './zerogpt.client';

/** Detector, humanizer, paraphraser, plagiarism and image checks, all through ZeroGPT. */
@Module({
  controllers: [AiController],
  providers: [AiService, ZeroGptClient],
})
export class AiModule {}
