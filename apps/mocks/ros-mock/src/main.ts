import { NestFactory } from '@nestjs/core';
import { Mocks/rosMockModule } from './mocks/ros-mock.module';

async function bootstrap() {
  const app = await NestFactory.create(Mocks/rosMockModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
