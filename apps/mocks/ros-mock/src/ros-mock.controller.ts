import { Controller, Get, Post, Body } from '@nestjs/common';
import { RosMockService } from './ros-mock.service';

@Controller()
export class RosMockController {
  constructor(private readonly rosMockService: RosMockService) {}

  @Post('api/routes/optimise')
  optimiseRoute(@Body() body: any) {
    return this.rosMockService.optimiseRoute(body);
  }

  @Get('api/routes')
  getRoutes() {
    return this.rosMockService.getRoutes();
  }

  @Get('health')
  health() {
    return { status: 'ok', service: 'ros-mock', protocol: 'REST/JSON' };
  }
}
