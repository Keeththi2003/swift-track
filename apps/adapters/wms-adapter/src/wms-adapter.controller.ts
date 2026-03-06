import { Controller, Get, Inject, OnModuleInit } from '@nestjs/common';
import { ClientKafka, EventPattern, Payload } from '@nestjs/microservices';
import { WmsAdapterService } from './wms-adapter.service';

@Controller()
export class WmsAdapterController implements OnModuleInit {
  constructor(
    private readonly wmsAdapterService: WmsAdapterService,
    @Inject('KAFKA_SERVICE') private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    await this.kafkaClient.connect();
  }

  @EventPattern('saga.warehouse-process')
  async handleWarehouseProcess(@Payload() message: any) {
    const { orderId } = message;
    try {
      const result = await this.wmsAdapterService.addPackage(orderId);
      this.kafkaClient.emit('saga.warehouse-processed', {
        orderId,
        packageId: result.data?.packageId,
        status: result.data?.status,
        success: result.success,
      });
    } catch (error) {
      this.kafkaClient.emit('saga.warehouse-processed', {
        orderId,
        success: false,
        error: error.message,
      });
    }
  }

  @Get('health')
  health() {
    return { status: 'ok', service: 'wms-adapter', protocol: 'TCP/IP' };
  }
}
