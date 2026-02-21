import { NestFactory } from '@nestjs/core';
import { CmsAdapterModule } from './cms-adapter.module';

async function bootstrap() {
  const app = await NestFactory.create(CmsAdapterModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
