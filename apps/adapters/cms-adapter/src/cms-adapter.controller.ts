import { Controller, Get } from '@nestjs/common';
import { CmsAdapterService } from './cms-adapter.service';

@Controller()
export class CmsAdapterController {
  constructor(private readonly cmsAdapterService: CmsAdapterService) {}

  @Get()
  getHello(): string {
    return this.cmsAdapterService.getHello();
  }
}
