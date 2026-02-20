import { Controller, Get } from '@nestjs/common';
import { Adapters/cmsAdapterService } from './adapters/cms-adapter.service';

@Controller()
export class Adapters/cmsAdapterController {
  constructor(private readonly adapters/cmsAdapterService: Adapters/cmsAdapterService) {}

  @Get()
  getHello(): string {
    return this.adapters/cmsAdapterService.getHello();
  }
}
