import { PLAGIARISM_MIN_WORDS } from '@humanizer/contract';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

import { ApiError } from '../../errors';
import { countWords } from '../../providers/zerogpt/text';
import { parseBody, textSchema } from '../../schemas';

export async function plagiarismRoutes(app: FastifyInstance) {
  const body = z.object({ text: textSchema(app.deps.config.maxTextChars) });

  app.post('/v1/plagiarism', async (request) => {
    const { text } = parseBody(body, request.body);
    // ZeroGPT rejects short texts but still bills the call, so check first.
    if (countWords(text) < PLAGIARISM_MIN_WORDS) {
      throw new ApiError(400, 'bad_request', `The text needs at least ${PLAGIARISM_MIN_WORDS} words.`);
    }
    request.log.info({ chars: text.length }, 'plagiarism');
    return app.deps.provider.checkPlagiarism(text);
  });
}
