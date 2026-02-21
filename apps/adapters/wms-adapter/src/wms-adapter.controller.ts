import { Controller, Get } from '@nestjs/common';
import { WmsAdapterService } from './wms-adapter.service';

@Controller()
export class WmsAdapterController {
  constructor(private readonly wmsAdapterService: WmsAdapterService) {}

  @Get()
  getHello(): string {
    return this.wmsAdapterService.getHello();
  }
}
