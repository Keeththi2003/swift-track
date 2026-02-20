import { Controller, Get } from '@nestjs/common';
import { Adapters/wmsAdapterService } from './adapters/wms-adapter.service';

@Controller()
export class Adapters/wmsAdapterController {
  constructor(private readonly adapters/wmsAdapterService: Adapters/wmsAdapterService) {}

  @Get()
  getHello(): string {
    return this.adapters/wmsAdapterService.getHello();
  }
}
