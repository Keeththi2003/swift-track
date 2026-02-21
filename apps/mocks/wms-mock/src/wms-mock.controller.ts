import { Controller, Get } from '@nestjs/common';
import {WmsMockService } from './wms-mock.service';

@Controller()
export class WmsMockController {
  constructor(private readonly wmsMockService: WmsMockService) {}

  @Get()
  getHello(): string {
    return this.wmsMockService.getHello();
  }
}
