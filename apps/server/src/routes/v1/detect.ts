import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

import { parseBody, textSchema } from '../../schemas';

export async function detectRoutes(app: FastifyInstance) {
  const body = z.object({ text: textSchema(app.deps.config.maxTextChars) });

  app.post('/v1/detect', async (request) => {
    const { text } = parseBody(body, request.body);
    request.log.info({ chars: text.length }, 'detect');
    return app.deps.provider.detect(text);
  });
}
