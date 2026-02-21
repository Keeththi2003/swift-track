import { NestFactory } from '@nestjs/core';
import { RosAdapterModule } from './ros-adapter.module';

async function bootstrap() {
  const app = await NestFactory.create(RosAdapterModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
