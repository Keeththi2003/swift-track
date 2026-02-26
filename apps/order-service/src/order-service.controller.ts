import { Body, Controller, Get, Post } from '@nestjs/common';
import { OrderServiceService } from './order-service.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller()
export class OrderServiceController {
  constructor(private readonly orderServiceService: OrderServiceService) {}

  @Get()
  getHello(): string {
    return this.orderServiceService.getHello();
  }

  @Post('orders')
  createOrder(@Body() payload: CreateOrderDto) {
    return this.orderServiceService.createOrder(payload);
  }
}
