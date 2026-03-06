import { Module } from '@nestjs/common';
import { CmsMockController } from './cms-mock.controller';
import { CmsMockService } from './cms-mock.service';

@Module({
  controllers: [CmsMockController],
  providers: [CmsMockService],
})
export class CmsMockModule {}
