import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { CmsAdapterController } from './cms-adapter.controller';
import { CmsAdapterService } from './cms-adapter.service';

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
            groupId: 'cms-adapter-producer-group',
          },
        },
      },
    ]),
  ],
  controllers: [CmsAdapterController],
  providers: [CmsAdapterService],
})
export class CmsAdapterModule {}
