import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import Fastify, { type FastifyInstance } from 'fastify';

import type { Config } from './config';
import { ApiError, errorHandler } from './errors';
import type { Provider } from './providers/types';
import { healthRoutes } from './routes/health';
import { analysisRoutes } from './routes/v1/analysis';

export type AppDeps = { config: Config; provider: Provider; logger?: boolean };

declare module 'fastify' {
  interface FastifyInstance {
    deps: AppDeps;
  }
}

/** The only way to create the server: index.ts and the tests both go through here. */
export function buildApp(deps: AppDeps): FastifyInstance {
  const app = Fastify({
    logger: deps.logger
      ? { redact: ['req.headers.authorization', 'req.headers.apikey', 'req.body'] }
      : false,
  });
  app.decorate('deps', deps);
  app.setErrorHandler(errorHandler);
  app.setNotFoundHandler((_request, reply) => {
    reply.status(404).send(new ApiError(404, 'not_found', 'Route not found.').toBody());
  });

  app.register(cors, { origin: deps.config.corsOrigin ?? false });
  app.register(rateLimit, {
    max: 60,
    timeWindow: '1 minute',
    errorResponseBuilder: () => new ApiError(429, 'rate_limited', 'Too many requests. Try again in a minute.'),
  });

  app.register(healthRoutes);
  app.register(analysisRoutes);
  return app;
}
