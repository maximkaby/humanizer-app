import { Controller, Post } from '@nestjs/common';

import { ApiError } from '../common/api-error';

/** In-Depth Analysis needs an LLM that is not chosen yet; the app keeps its mock until then. */
@Controller('v1')
export class AnalysisController {
  @Post(['analysis', 'analysis-image'])
  analysis() {
    throw new ApiError(501, 'not_implemented', 'Analysis is not available yet.');
  }
}
