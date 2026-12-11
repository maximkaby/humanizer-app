import { Module } from '@nestjs/common';

import { ZeroGptClient } from './zerogpt.client';
import { ZeroGptService } from './zerogpt.service';

@Module({
  providers: [ZeroGptClient, ZeroGptService],
  exports: [ZeroGptService],
})
export class ZeroGptModule {}
