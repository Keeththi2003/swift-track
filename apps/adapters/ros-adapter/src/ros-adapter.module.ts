import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { RosAdapterController } from './ros-adapter.controller';
import { RosAdapterService } from './ros-adapter.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'KAFKA_SERVICE',
        transport: Transport.KAFKA,
        options: {
          client: {
            brokers: [process.env.KAFKA_BROKER || 'kafka:9092'],
          },
          consumer: {
            groupId: 'ros-adapter-producer-group',
          },
        },
      },
    ]),
  ],
  controllers: [RosAdapterController],
  providers: [RosAdapterService],
})
export class RosAdapterModule {}
