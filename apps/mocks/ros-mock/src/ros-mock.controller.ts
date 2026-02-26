import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import { RosMockService } from './ros-mock.service';

@Controller()
export class RosMockController {
  private readonly logger = new Logger(RosMockController.name);

  constructor(private readonly rosMockService: RosMockService) {}

  @Get()
  getHello(): string {
    return this.rosMockService.getHello();
  }

  @Post('routes/optimize')
  async optimizeRoute(@Body() payload: any) {
    this.logger.log(`[ROS MOCK] Received route optimization request: ${JSON.stringify(payload)}`);
    return this.rosMockService.optimizeRoute(payload);
  }
}
