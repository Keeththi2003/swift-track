import { NestFactory } from '@nestjs/core';
import { Mocks/wmsMockModule } from './mocks/wms-mock.module';

async function bootstrap() {
  const app = await NestFactory.create(Mocks/wmsMockModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
