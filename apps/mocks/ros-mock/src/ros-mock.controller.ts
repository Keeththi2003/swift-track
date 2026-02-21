import { Controller, Get } from '@nestjs/common';
import { RosMockService } from './ros-mock.service';

@Controller()
export class RosMockController {
  constructor(private readonly rosMockService: RosMockService) {}

  @Get()
  getHello(): string {
    return this.rosMockService.getHello();
  }
}
