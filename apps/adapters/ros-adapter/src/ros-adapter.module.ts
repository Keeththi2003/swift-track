import { Module } from '@nestjs/common';
import { Adapters/rosAdapterController } from './adapters/ros-adapter.controller';
import { Adapters/rosAdapterService } from './adapters/ros-adapter.service';

@Module({
  imports: [],
  controllers: [Adapters/rosAdapterController],
  providers: [Adapters/rosAdapterService],
})
export class Adapters/rosAdapterModule {}
