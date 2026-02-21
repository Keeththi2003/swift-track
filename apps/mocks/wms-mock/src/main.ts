import { NestFactory } from '@nestjs/core';
import { WmsMockModule } from './wms-mock.module';

async function bootstrap() {
  const app = await NestFactory.create(WmsMockModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
