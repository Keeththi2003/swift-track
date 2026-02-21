import { NestFactory } from '@nestjs/core';
import { CmsMockModule } from './cms-mock.module';

async function bootstrap() {
  const app = await NestFactory.create(CmsMockModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
