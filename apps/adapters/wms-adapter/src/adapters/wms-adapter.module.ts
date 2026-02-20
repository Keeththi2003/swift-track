import { Module } from '@nestjs/common';
import { Adapters/wmsAdapterController } from './adapters/wms-adapter.controller';
import { Adapters/wmsAdapterService } from './adapters/wms-adapter.service';

@Module({
  imports: [],
  controllers: [Adapters/wmsAdapterController],
  providers: [Adapters/wmsAdapterService],
})
export class Adapters/wmsAdapterModule {}
