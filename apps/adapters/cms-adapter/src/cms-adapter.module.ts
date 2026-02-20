import { Module } from '@nestjs/common';
import { Adapters/cmsAdapterController } from './adapters/cms-adapter.controller';
import { Adapters/cmsAdapterService } from './adapters/cms-adapter.service';

@Module({
  imports: [],
  controllers: [Adapters/cmsAdapterController],
  providers: [Adapters/cmsAdapterService],
})
export class Adapters/cmsAdapterModule {}
