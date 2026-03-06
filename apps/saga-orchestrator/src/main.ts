import { NestFactory } from '@nestjs/core';
import { SagaOrchestratorModule } from './saga-orchestrator.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(SagaOrchestratorModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        brokers: [process.env.KAFKA_BROKER || 'kafka:9092'],
      },
      consumer: {
        groupId: 'saga-orchestrator-group',
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(3009);
}
bootstrap();
