import 'reflect-metadata';

import multipart from '@fastify/multipart';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';

import { AppModule, type AppOptions } from './app.module';
import { ApiExceptionFilter } from './common/api-exception.filter';
import { MAX_IMAGE_BYTES } from './v1/detect-image.controller';

/** Builds a ready Nest app on Fastify; main.ts and the tests both go through here. */
export async function createApp(options: AppOptions & { logger?: boolean }): Promise<NestFastifyApplication> {
  const { config } = options;
  const adapter = new FastifyAdapter({
    trustProxy: config.trustProxy,
    logger: options.logger ? { redact: ['req.headers.authorization', 'req.headers.apikey'] } : false,
  });
  const app = await NestFactory.create<NestFastifyApplication>(AppModule.forRoot(options), adapter, {
    logger: options.logger ? undefined : false,
  });

  await app.register(multipart, { limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } });
  app.enableCors({ origin: config.corsOrigin ?? false });
  app.useGlobalFilters(new ApiExceptionFilter(app.get(HttpAdapterHost)));

  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return app;
}
