import { NestFactory } from '@nestjs/core';
import { AuthModule } from './auth-service.module';

async function bootstrap() {
  const app = await NestFactory.create(AuthModule);
  app.enableCors({ origin: '*' });
  await app.listen(process.env.port ?? 3002);
}
bootstrap();
