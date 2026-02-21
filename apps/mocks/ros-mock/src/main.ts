import { NestFactory } from '@nestjs/core';
import { RosMockModule } from './ros-mock.module';

async function bootstrap() {
  const app = await NestFactory.create(RosMockModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
