import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';

import { AiService } from '../src/ai/ai.service';
import { configureApp, createAdapter } from '../src/app';
import { AppModule } from '../src/app.module';
import { type AppConfig, loadConfig } from '../src/config/app-config';

export const testConfig = (env: Record<string, string> = {}): AppConfig => loadConfig({ ZEROGPT_API_KEY: 'k', ...env });

/** The real app with AiService replaced, so no test reaches the paid ZeroGPT API. */
export async function createTestApp(aiService: Partial<Record<keyof AiService, unknown>>, config = testConfig()) {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.forRoot(config)] })
    .overrideProvider(AiService)
    .useValue(aiService)
    .compile();
  const app = moduleRef.createNestApplication<NestFastifyApplication>(createAdapter(config), { logger: false });
  return configureApp(app, config);
}
