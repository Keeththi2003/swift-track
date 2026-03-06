import { NestFactory } from '@nestjs/core';
import { WmsAdapterModule } from './wms-adapter.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(WmsAdapterModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        brokers: [process.env.KAFKA_BROKER || 'kafka:9092'],
      },
      consumer: {
        groupId: 'wms-adapter-group',
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(3008);
}
bootstrap();
