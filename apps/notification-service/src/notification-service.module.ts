import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { NotificationController } from './notification-service.controller';
import { NotificationService } from './notification-service.service';
import { NotificationEventsController } from './notification-events.controller';
import { DatabaseService } from './database.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'KAFKA_SERVICE',
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: [process.env.KAFKA_BROKER ?? 'kafka:9092'],
          },
          producer: {
            allowAutoTopicCreation: true,
          },
        },
      },
    ]),
  ],
  controllers: [NotificationController, NotificationEventsController],
  providers: [NotificationService, DatabaseService],
})
export class NotificationServiceModule {}
