import { Controller, Get } from '@nestjs/common';
import { CmsMockService } from './cms-mock.service';

@Controller()
export class CmsMockController {
  constructor(private readonly cmsMockService: CmsMockService) {}

  @Get()
  getHello(): string {
    return this.cmsMockService.getHello();
  }
}
