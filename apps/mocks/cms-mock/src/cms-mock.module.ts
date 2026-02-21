import { Module } from '@nestjs/common';
import { CmsMockController } from './cms-mock.controller';
import { CmsMockService } from './cms-mock.service';

@Module({
  imports: [],
  controllers: [CmsMockController],
  providers: [CmsMockService],
})
export class CmsMockModule {}
