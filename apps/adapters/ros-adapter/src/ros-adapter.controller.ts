import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import { RosAdapterService } from './ros-adapter.service';

@Controller()
export class RosAdapterController {
  private readonly logger = new Logger(RosAdapterController.name);

  constructor(private readonly rosAdapterService: RosAdapterService) {}

  @Get()
  getHello(): string {
    return this.rosAdapterService.getHello();
  }

  @Post('ros/optimize-route')
  async optimizeRoute(@Body() payload: any) {
    this.logger.log(`ROS Adapter received route optimization request for ${payload.orderId}`);
    return this.rosAdapterService.optimizeRouteWithRos(payload);
  }
}
