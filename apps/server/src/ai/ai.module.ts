import { type DynamicModule, Global, Module } from '@nestjs/common';

import { ZeroGptModule } from '../zerogpt/zerogpt.module';
import { ZeroGptService } from '../zerogpt/zerogpt.service';
import { AiProvider } from './ai-provider';

/** Provides AiProvider app-wide: ZeroGPT by default, a stub in tests. */
@Global()
@Module({})
export class AiModule {
  static register(options: { provider?: AiProvider } = {}): DynamicModule {
    return {
      module: AiModule,
      imports: options.provider ? [] : [ZeroGptModule],
      providers: [
        options.provider
          ? { provide: AiProvider, useValue: options.provider }
          : { provide: AiProvider, useExisting: ZeroGptService },
      ],
      exports: [AiProvider],
    };
  }
}
