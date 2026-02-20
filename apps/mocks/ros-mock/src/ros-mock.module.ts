import { Module } from '@nestjs/common';
import { Mocks/rosMockController } from './mocks/ros-mock.controller';
import { Mocks/rosMockService } from './mocks/ros-mock.service';

@Module({
  imports: [],
  controllers: [Mocks/rosMockController],
  providers: [Mocks/rosMockService],
})
export class Mocks/rosMockModule {}
