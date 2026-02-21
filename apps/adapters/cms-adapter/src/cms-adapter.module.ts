import { Module } from '@nestjs/common';
import { CmsAdapterController } from './cms-adapter.controller';
import { CmsAdapterService } from './cms-adapter.service';

@Module({
  imports: [],
  controllers: [CmsAdapterController],
  providers: [CmsAdapterService],
})
export class CmsAdapterModule {}
