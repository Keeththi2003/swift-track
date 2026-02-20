import { Controller, Get } from '@nestjs/common';
import { Adapters/rosAdapterService } from './adapters/ros-adapter.service';

@Controller()
export class Adapters/rosAdapterController {
  constructor(private readonly adapters/rosAdapterService: Adapters/rosAdapterService) {}

  @Get()
  getHello(): string {
    return this.adapters/rosAdapterService.getHello();
  }
}
