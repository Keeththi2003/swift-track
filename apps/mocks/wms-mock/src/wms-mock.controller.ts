import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import {WmsMockService } from './wms-mock.service';

@Controller()
export class WmsMockController {
  private readonly logger = new Logger(WmsMockController.name);

  constructor(private readonly wmsMockService: WmsMockService) {}

  @Get()
  getHello(): string {
    return this.wmsMockService.getHello();
  }

  @Post('packages/confirm')
  async confirmPackage(@Body() payload: any) {
    this.logger.log(`[WMS MOCK] Received package confirmation request: ${JSON.stringify(payload)}`);
    return this.wmsMockService.confirmPackage(payload);
  }
}
