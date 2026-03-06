import { Controller, Get, Inject, OnModuleInit } from '@nestjs/common';
import { ClientKafka, EventPattern, Payload } from '@nestjs/microservices';
import { CmsAdapterService } from './cms-adapter.service';

@Controller()
export class CmsAdapterController implements OnModuleInit {
  constructor(
    private readonly cmsAdapterService: CmsAdapterService,
    @Inject('KAFKA_SERVICE') private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    await this.kafkaClient.connect();
  }

  @EventPattern('saga.validate-client')
  async handleValidateClient(@Payload() message: any) {
    const { orderId, clientId } = message;
    try {
      const client = await this.cmsAdapterService.getClient(clientId);
      this.kafkaClient.emit('saga.client-validated', {
        orderId,
        clientId,
        client,
        success: !!client,
      });
    } catch (error) {
      this.kafkaClient.emit('saga.client-validated', {
        orderId,
        clientId,
        success: false,
        error: error.message,
      });
    }
  }

  @Get('api/clients')
  getAllClients() {
    return this.cmsAdapterService.getAllClients();
  }

  @Get('health')
  health() {
    return { status: 'ok', service: 'cms-adapter', protocol: 'SOAP/XML' };
  }
}
