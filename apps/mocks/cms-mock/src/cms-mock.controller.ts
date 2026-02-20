import { Controller, Get } from '@nestjs/common';
import { Mocks/cmsMockService } from './mocks/cms-mock.service';

@Controller()
export class Mocks/cmsMockController {
  constructor(private readonly mocks/cmsMockService: Mocks/cmsMockService) {}

  @Get()
  getHello(): string {
    return this.mocks/cmsMockService.getHello();
  }
}
