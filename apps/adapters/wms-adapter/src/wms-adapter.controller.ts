import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import { WmsAdapterService } from './wms-adapter.service';

@Controller()
export class WmsAdapterController {
  private readonly logger = new Logger(WmsAdapterController.name);

  constructor(private readonly wmsAdapterService: WmsAdapterService) {}

  @Get()
  getHello(): string {
    return this.wmsAdapterService.getHello();
  }

  @Post('wms/confirm-package')
  async confirmPackage(@Body() payload: any) {
    this.logger.log(`WMS Adapter received package confirmation request for ${payload.orderId}`);
    return this.wmsAdapterService.confirmPackageWithWms(payload);
  }
}
