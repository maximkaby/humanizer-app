import { READABILITY_LEVELS } from '@humanizer/contract';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

import { parseBody, textSchema } from '../../schemas';

export async function rewriteRoutes(app: FastifyInstance) {
  const body = z.object({
    text: textSchema(app.deps.config.maxTextChars),
    readability: z.enum(READABILITY_LEVELS),
  });

  for (const kind of ['humanize', 'paraphrase'] as const) {
    app.post(`/v1/${kind}`, async (request) => {
      const input = parseBody(body, request.body);
      request.log.info({ chars: input.text.length, readability: input.readability }, kind);
      return app.deps.provider.rewrite(kind, input);
    });
  }
}
