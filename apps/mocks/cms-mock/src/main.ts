import { NestFactory } from '@nestjs/core';
import { CmsMockModule } from './cms-mock.module';

async function bootstrap() {
  const app = await NestFactory.create(CmsMockModule, {
    // Disable body parsing so we can read raw XML
    bodyParser: false,
  });
  app.enableCors();
  await app.listen(4001);
}
bootstrap();
