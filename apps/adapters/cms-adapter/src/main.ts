import { NestFactory } from '@nestjs/core';
import { Adapters/cmsAdapterModule } from './adapters/cms-adapter.module';

async function bootstrap() {
  const app = await NestFactory.create(Adapters/cmsAdapterModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
