import { Module } from '@nestjs/common';
import { Mocks/wmsMockController } from './mocks/wms-mock.controller';
import { Mocks/wmsMockService } from './mocks/wms-mock.service';

@Module({
  imports: [],
  controllers: [Mocks/wmsMockController],
  providers: [Mocks/wmsMockService],
})
export class Mocks/wmsMockModule {}
