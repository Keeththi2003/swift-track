import {
  Controller,
  Post,
  Body,
  Headers,
  UseGuards,
} from '@nestjs/common';
import { GatewayService } from './api-gateway.service';
import { JwtAuthGuard } from './auth.guard';

@Controller()
export class GatewayController {
  constructor(private gatewayService: GatewayService) {}

  // PUBLIC ROUTES
  @Post('auth/register')
  register(@Body() body: any) {
    return this.gatewayService.forwardToAuth('/auth/register', body);
  }

  @Post('auth/login')
  login(@Body() body: any) {
    return this.gatewayService.forwardToAuth('/auth/login', body);
  }

  // PROTECTED ROUTES
  @UseGuards(JwtAuthGuard)
  @Post('orders')
  createOrder(
    @Body() body: any,
    @Headers() headers: any,
  ) {
    return this.gatewayService.forwardToOrder(
      '/orders',
      body,
      headers,
    );
  }
}