import { NestFactory } from '@nestjs/core';
import { SagaOrchestratorModule } from './saga-orchestrator.module';

async function bootstrap() {
  const app = await NestFactory.create(SagaOrchestratorModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
