import { NestFactory } from '@nestjs/core';
import { RosMockModule } from './ros-mock.module';

async function bootstrap() {
  const app = await NestFactory.create(RosMockModule);
  app.enableCors();
  await app.listen(4002);
}
bootstrap();
