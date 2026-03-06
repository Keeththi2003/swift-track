import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { DriverController } from './driver-service.controller';
import { DriverEventsController } from './driver-events.controller';
import { DriverService } from './driver-service.service';
import { DatabaseService } from './database.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'KAFKA_SERVICE',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'driver-producer',
            brokers: ['kafka:9092'],
          },
        },
      },
    ]),
  ],
  controllers: [DriverController, DriverEventsController],
  providers: [DriverService, DatabaseService],
})
export class DriverServiceModule {}
