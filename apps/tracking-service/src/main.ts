import { NestFactory } from '@nestjs/core';
import { TrackingServiceModule } from './tracking-service.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(TrackingServiceModule);

  app.enableCors({ origin: '*' });

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: 'tracking-service',
        brokers: ['kafka:9092'],
      },
      consumer: {
        groupId: 'tracking-consumer-group',
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(3003);
}
bootstrap();
