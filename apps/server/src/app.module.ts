import { type DynamicModule, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import type { AiProvider } from './ai/ai-provider';
import { AiModule } from './ai/ai.module';
import { ApiExceptionFilter } from './common/api-exception.filter';
import type { AppConfig } from './config/app-config';
import { HealthModule } from './health/health.module';
import { V1Module } from './v1/v1.module';

export type AppOptions = {
  /** Already validated by loadConfig (main.ts reads process.env, tests pass values). */
  config: AppConfig;
  /** Tests pass a stub; otherwise AiModule binds ZeroGPT. */
  provider?: AiProvider;
};

@Module({})
export class AppModule {
  static forRoot({ config, provider }: AppOptions): DynamicModule {
    return {
      module: AppModule,
      imports: [
        ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, load: [() => config] }),
        ThrottlerModule.forRoot({ throttlers: [{ ttl: 60_000, limit: 60 }] }),
        AiModule.register({ provider }),
        HealthModule,
        V1Module,
      ],
      providers: [
        { provide: APP_GUARD, useClass: ThrottlerGuard },
        { provide: APP_FILTER, useClass: ApiExceptionFilter },
      ],
    };
  }
}
