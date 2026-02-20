import { NestFactory } from '@nestjs/core';
import { Mocks/cmsMockModule } from './mocks/cms-mock.module';

async function bootstrap() {
  const app = await NestFactory.create(Mocks/cmsMockModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
