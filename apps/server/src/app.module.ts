import { type DynamicModule, Logger, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import type { Config } from './config';
import { HealthController } from './health/health.controller';
import { createZeroGptProvider } from './providers/zerogpt';
import { createZeroGptClient } from './providers/zerogpt/client';
import type { Provider } from './providers/types';
import { AI_PROVIDER, CONFIG } from './tokens';
import { AnalysisController } from './v1/analysis.controller';
import { DetectImageController } from './v1/detect-image.controller';
import { DetectController } from './v1/detect.controller';
import { PlagiarismController } from './v1/plagiarism.controller';
import { RewriteController } from './v1/rewrite.controller';

export type AppOptions = {
  config: Config;
  /** Tests pass a stub; otherwise the ZeroGPT provider is built from config. */
  provider?: Provider;
};

function zeroGptProvider(config: Config): Provider {
  const logger = new Logger('ZeroGPT');
  return createZeroGptProvider(
    createZeroGptClient({
      baseUrl: config.zerogptBaseUrl,
      apiKey: config.zerogptApiKey,
      log: { warn: (obj, msg) => logger.warn({ msg, ...obj }) },
    }),
  );
}

@Module({})
export class AppModule {
  static forRoot({ config, provider }: AppOptions): DynamicModule {
    return {
      module: AppModule,
      imports: [ThrottlerModule.forRoot({ throttlers: [{ ttl: 60_000, limit: 60 }] })],
      controllers: [
        HealthController,
        DetectController,
        RewriteController,
        PlagiarismController,
        DetectImageController,
        AnalysisController,
      ],
      providers: [
        { provide: CONFIG, useValue: config },
        { provide: AI_PROVIDER, useValue: provider ?? zeroGptProvider(config) },
        { provide: APP_GUARD, useClass: ThrottlerGuard },
      ],
    };
  }
}
