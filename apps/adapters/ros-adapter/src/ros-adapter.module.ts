import { Module } from '@nestjs/common';
import { RosAdapterController } from './ros-adapter.controller';
import { RosAdapterService } from './ros-adapter.service';

@Module({
  imports: [],
  controllers: [RosAdapterController],
  providers: [RosAdapterService],
})
export class RosAdapterModule {}
