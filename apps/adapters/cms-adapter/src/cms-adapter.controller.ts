import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import { CmsAdapterService } from './cms-adapter.service';

@Controller()
export class CmsAdapterController {
  private readonly logger = new Logger(CmsAdapterController.name);

  constructor(private readonly cmsAdapterService: CmsAdapterService) {}

  @Get()
  getHello(): string {
    return this.cmsAdapterService.getHello();
  }

  @Post('cms/confirm')
  async confirmOrder(@Body() payload: any) {
    this.logger.log(`CMS Adapter received order confirmation request for ${payload.orderId}`);
    return this.cmsAdapterService.confirmOrderWithCms(payload);
  }
}
