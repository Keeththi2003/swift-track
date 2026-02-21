import { Module } from '@nestjs/common';
import { WmsMockController } from './wms-mock.controller';
import { WmsMockService } from './wms-mock.service';

@Module({
  imports: [],
  controllers: [WmsMockController],
  providers: [WmsMockService],
})
export class WmsMockModule {}
