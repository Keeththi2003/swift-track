import { Controller, Get } from '@nestjs/common';
import { Mocks/rosMockService } from './mocks/ros-mock.service';

@Controller()
export class Mocks/rosMockController {
  constructor(private readonly mocks/rosMockService: Mocks/rosMockService) {}

  @Get()
  getHello(): string {
    return this.mocks/rosMockService.getHello();
  }
}
