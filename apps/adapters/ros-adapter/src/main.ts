import { NestFactory } from '@nestjs/core';
import { Adapters/rosAdapterModule } from './adapters/ros-adapter.module';

async function bootstrap() {
  const app = await NestFactory.create(Adapters/rosAdapterModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
