import { NestFactory } from '@nestjs/core';
import { DriverServiceModule } from './driver-service.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(DriverServiceModule);

  app.enableCors({ origin: '*' });

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: 'driver-service',
        brokers: ['kafka:9092'],
      },
      consumer: {
        groupId: 'driver-consumer-group',
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(3004);
}
bootstrap();
