import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { SagaOrchestratorController } from './saga-orchestrator.controller';
import { SagaOrchestratorService } from './saga-orchestrator.service';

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
            groupId: 'saga-orchestrator-producer-group',
          },
        },
      },
    ]),
  ],
  controllers: [SagaOrchestratorController],
  providers: [SagaOrchestratorService],
})
export class SagaOrchestratorModule {}
