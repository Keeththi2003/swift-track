import { Controller, Get } from '@nestjs/common';
import { WmsMockService } from './wms-mock.service';

@Controller()
export class WmsMockController {
  constructor(private readonly wmsMockService: WmsMockService) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'wms-mock', protocol: 'TCP/IP', tcp: 'port 4003' };
  }
}
