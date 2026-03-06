import { NestFactory } from '@nestjs/core';
import { RosAdapterModule } from './ros-adapter.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(RosAdapterModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        brokers: [process.env.KAFKA_BROKER || 'kafka:9092'],
      },
      consumer: {
        groupId: 'ros-adapter-group',
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(3007);
}
bootstrap();
