import { NestFactory } from '@nestjs/core';
import { WmsAdapterModule } from './wms-adapter.module';

async function bootstrap() {
  const app = await NestFactory.create(WmsAdapterModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
