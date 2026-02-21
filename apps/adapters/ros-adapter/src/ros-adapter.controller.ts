import { Controller, Get } from '@nestjs/common';
import { RosAdapterService } from './ros-adapter.service';

@Controller()
export class RosAdapterController {
  constructor(private readonly rosAdapterService: RosAdapterService) {}

  @Get()
  getHello(): string {
    return this.rosAdapterService.getHello();
  }
}
