import type { FastifyInstance } from 'fastify';

import { ApiError } from '../../errors';

/** In-Depth Analysis needs an LLM that is not chosen yet; the app keeps its mock until then. */
export async function analysisRoutes(app: FastifyInstance) {
  for (const url of ['/v1/analysis', '/v1/analysis-image']) {
    app.post(url, async () => {
      throw new ApiError(501, 'not_implemented', 'Analysis is not available yet.');
    });
  }
}
