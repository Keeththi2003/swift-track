import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import { CmsMockService } from './cms-mock.service';

@Controller()
export class CmsMockController {
  private readonly logger = new Logger(CmsMockController.name);

  constructor(private readonly cmsMockService: CmsMockService) {}

  @Get()
  getHello(): string {
    return this.cmsMockService.getHello();
  }

  @Post('orders/confirm')
  async confirmOrder(@Body() payload: any) {
    this.logger.log(`[CMS MOCK] Received order confirmation request: ${JSON.stringify(payload)}`);
    return this.cmsMockService.confirmOrder(payload);
  }
}
