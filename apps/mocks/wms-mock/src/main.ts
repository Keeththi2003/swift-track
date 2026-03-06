import { NestFactory } from '@nestjs/core';
import { WmsMockModule } from './wms-mock.module';

async function bootstrap() {
  const app = await NestFactory.create(WmsMockModule);
  app.enableCors();
  // HTTP server on 4004 for REST testing; TCP server on 4003 started by WmsMockService
  await app.listen(4004);
}
bootstrap();
