import { Module } from '@nestjs/common';
import { RosMockController } from './ros-mock.controller';
import { RosMockService } from './ros-mock.service';

@Module({
  controllers: [RosMockController],
  providers: [RosMockService],
})
export class RosMockModule {}
