import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { GatewayController } from './api-gateway.controller';
import { GatewayService } from './api-gateway.service';

@Module({
  imports: [
    HttpModule,
    JwtModule.register({
      secret: 'super-secret-key',
    }),
  ],
  controllers: [GatewayController],
  providers: [GatewayService],
})
export class ApiGatewayModule {}