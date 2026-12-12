import 'reflect-metadata';

import multipart from '@fastify/multipart';
import { RequestMethod } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';

import { MAX_IMAGE_BYTES } from './ai/ai.controller';
import { AppModule } from './app.module';
import type { AppConfig } from './config/app-config';

export function createAdapter(config: AppConfig, logger = false) {
  return new FastifyAdapter({
    trustProxy: config.trustProxy,
    logger: logger ? { redact: ['req.headers.authorization', 'req.headers.apikey'] } : false,
  });
}

/** Everything around the modules: route prefix, multipart, CORS. main.ts and the e2e tests share it. */
export async function configureApp(app: NestFastifyApplication, config: AppConfig) {
  app.setGlobalPrefix('v1', { exclude: [{ path: 'health', method: RequestMethod.GET }] });
  await app.register(multipart, { limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } });
  app.enableCors({ origin: config.corsOrigin ?? false });
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return app;
}

export async function createApp(config: AppConfig, logger = false): Promise<NestFastifyApplication> {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule.forRoot(config), createAdapter(config, logger), {
    logger: logger ? undefined : false,
  });
  return configureApp(app, config);
}
