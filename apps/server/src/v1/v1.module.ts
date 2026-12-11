import { Module } from '@nestjs/common';

import { AnalysisController } from './analysis.controller';
import { DetectImageController } from './detect-image.controller';
import { DetectController } from './detect.controller';
import { PlagiarismController } from './plagiarism.controller';
import { RewriteController } from './rewrite.controller';

/** The `/v1/*` API the app calls. AiProvider comes from the global AiModule. */
@Module({
  controllers: [DetectController, RewriteController, PlagiarismController, DetectImageController, AnalysisController],
})
export class V1Module {}
