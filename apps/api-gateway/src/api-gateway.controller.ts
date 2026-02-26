import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiGatewayService } from './api-gateway.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller()
export class ApiGatewayController {
  constructor(private readonly apiGatewayService: ApiGatewayService) {}

  @Get()
  getHello(): string {
    return this.apiGatewayService.getHello();
  }

  @Post('orders')
  createOrder(@Body() payload: CreateOrderDto) {
    return this.apiGatewayService.createOrder(payload);
  }
}
