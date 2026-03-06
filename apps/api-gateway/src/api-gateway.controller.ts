import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  Headers,
  UseGuards,
  Req,
} from '@nestjs/common';
import { GatewayService } from './api-gateway.service';
import { JwtAuthGuard } from './auth.guard';

@Controller()
export class GatewayController {
  constructor(private gatewayService: GatewayService) {}

  // ─── PUBLIC AUTH ROUTES ───

  @Post('auth/register')
  register(@Body() body: any) {
    return this.gatewayService.postToAuth('/auth/register', body);
  }

  @Post('auth/login')
  login(@Body() body: any) {
    return this.gatewayService.postToAuth('/auth/login', body);
  }

  // ─── PROTECTED AUTH ROUTES ───

  @UseGuards(JwtAuthGuard)
  @Get('auth/profile')
  getProfile(@Req() req: any) {
    return this.gatewayService.getFromAuth(`/auth/users/${req.user.sub}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('auth/users')
  getAllUsers() {
    return this.gatewayService.getFromAuth('/auth/users');
  }

  @UseGuards(JwtAuthGuard)
  @Get('auth/users/role/:role')
  getUsersByRole(@Param('role') role: string) {
    return this.gatewayService.getFromAuth(`/auth/users/role/${role}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('auth/users/:id')
  getUserById(@Param('id') id: string) {
    return this.gatewayService.getFromAuth(`/auth/users/${id}`);
  }

  // ─── ORDER ROUTES ───

  @UseGuards(JwtAuthGuard)
  @Post('orders')
  createOrder(
    @Body() body: any,
    @Headers() headers: any,
  ) {
    return this.gatewayService.postToOrder(
      '/orders',
      body,
      headers,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('orders')
  getAllOrders(@Query('status') status?: string) {
    const query = status ? `?status=${status}` : '';
    return this.gatewayService.getFromOrder(`/orders${query}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('orders/customer/:customerId')
  getOrdersByCustomer(@Param('customerId') customerId: string) {
    return this.gatewayService.getFromOrder(`/orders/customer/${customerId}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('orders/my-orders')
  getMyOrders(@Req() req: any) {
    return this.gatewayService.getFromOrder(`/orders/customer/${req.user.sub}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('orders/:id')
  getOrder(@Param('id') id: string) {
    return this.gatewayService.getFromOrder(`/orders/${id}`);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('orders/:id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.gatewayService.patchOrder(`/orders/${id}/status`, body);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('orders/:id/cancel')
  cancelOrder(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    return this.gatewayService.patchOrder(`/orders/${id}/cancel`, {
      customerId: req.user.sub,
    });
  }
}