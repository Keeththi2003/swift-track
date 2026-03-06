import { NestFactory } from '@nestjs/core';
import { CmsAdapterModule } from './cms-adapter.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(CmsAdapterModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        brokers: [process.env.KAFKA_BROKER || 'kafka:9092'],
      },
      consumer: {
        groupId: 'cms-adapter-group',
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(3006);
}
bootstrap();
