import { Controller, Get, Inject, OnModuleInit } from '@nestjs/common';
import { ClientKafka, EventPattern, Payload } from '@nestjs/microservices';
import { RosAdapterService } from './ros-adapter.service';

@Controller()
export class RosAdapterController implements OnModuleInit {
  constructor(
    private readonly rosAdapterService: RosAdapterService,
    @Inject('KAFKA_SERVICE') private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    await this.kafkaClient.connect();
  }

  @EventPattern('saga.optimise-route')
  async handleOptimiseRoute(@Payload() message: any) {
    const { orderId, pickup, delivery } = message;
    try {
      const route = await this.rosAdapterService.optimiseRoute({ orderId, pickup, delivery });
      this.kafkaClient.emit('saga.route-optimised', {
        orderId,
        route,
        success: true,
      });
    } catch (error) {
      this.kafkaClient.emit('saga.route-optimised', {
        orderId,
        success: false,
        error: error.message,
      });
    }
  }

  @Get('api/routes')
  getRoutes() {
    return this.rosAdapterService.getRoutes();
  }

  @Get('health')
  health() {
    return { status: 'ok', service: 'ros-adapter', protocol: 'REST/JSON' };
  }
}
