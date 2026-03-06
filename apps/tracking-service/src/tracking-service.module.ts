import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TrackingController } from './tracking-service.controller';
import { TrackingEventsController } from './tracking-events.controller';
import { TrackingService } from './tracking-service.service';
import { DatabaseService } from './database.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'KAFKA_SERVICE',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'tracking-producer',
            brokers: ['kafka:9092'],
          },
        },
      },
    ]),
  ],
  controllers: [TrackingController, TrackingEventsController],
  providers: [TrackingService, DatabaseService],
})
export class TrackingServiceModule {}
