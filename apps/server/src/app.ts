import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import Fastify, { type FastifyBaseLogger, type FastifyInstance } from 'fastify';

import type { Config } from './config';
import { ApiError, errorHandler } from './errors';
import type { Provider } from './providers/types';
import { healthRoutes } from './routes/health';
import { analysisRoutes } from './routes/v1/analysis';
import { detectRoutes } from './routes/v1/detect';
import { detectImageRoutes } from './routes/v1/detect-image';
import { plagiarismRoutes } from './routes/v1/plagiarism';
import { rewriteRoutes } from './routes/v1/rewrite';

export type AppDeps = {
  config: Config;
  /** A ready provider (tests) or a factory that gets the app's logger (index.ts). */
  provider: Provider | ((log: FastifyBaseLogger) => Provider);
  logger?: boolean;
};

declare module 'fastify' {
  interface FastifyInstance {
    deps: { config: Config; provider: Provider };
  }
}

/** The only way to create the server: index.ts and the tests both go through here. */
export function buildApp(deps: AppDeps): FastifyInstance {
  const app = Fastify({
    trustProxy: deps.config.trustProxy,
    logger: deps.logger
      ? { redact: ['req.headers.authorization', 'req.headers.apikey', 'req.body'] }
      : false,
  });
  const provider = typeof deps.provider === 'function' ? deps.provider(app.log) : deps.provider;
  app.decorate('deps', { config: deps.config, provider });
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
  app.register(detectRoutes);
  app.register(rewriteRoutes);
  app.register(plagiarismRoutes);
  app.register(detectImageRoutes);
  return app;
}
