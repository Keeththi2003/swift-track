import { NestFactory } from '@nestjs/core';
import { Adapters/wmsAdapterModule } from './adapters/wms-adapter.module';

async function bootstrap() {
  const app = await NestFactory.create(Adapters/wmsAdapterModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
