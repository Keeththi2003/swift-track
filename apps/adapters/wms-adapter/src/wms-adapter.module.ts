import { Module } from '@nestjs/common';
import { WmsAdapterController } from './wms-adapter.controller';
import { WmsAdapterService } from './wms-adapter.service';

@Module({
  imports: [],
  controllers: [WmsAdapterController],
  providers: [WmsAdapterService],
})
export class WmsAdapterModule {}
