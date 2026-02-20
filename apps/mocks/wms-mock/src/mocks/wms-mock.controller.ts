import { Controller, Get } from '@nestjs/common';
import { Mocks/wmsMockService } from './mocks/wms-mock.service';

@Controller()
export class Mocks/wmsMockController {
  constructor(private readonly mocks/wmsMockService: Mocks/wmsMockService) {}

  @Get()
  getHello(): string {
    return this.mocks/wmsMockService.getHello();
  }
}
