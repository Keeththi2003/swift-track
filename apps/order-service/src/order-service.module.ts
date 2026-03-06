import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { OrderController } from './orders/order.controller';
import { OrderEventsController } from './orders/order.events.controller';
import { OrderService } from './orders/order.service';
import { DatabaseService } from './database.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'KAFKA_SERVICE',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'order-producer',
            brokers: ['kafka:9092'],
          },
        },
      },
    ]),
  ],
  controllers: [OrderController, OrderEventsController],
  providers: [OrderService, DatabaseService],
})
export class OrderServiceModule {}