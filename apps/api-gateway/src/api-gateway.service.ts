import { Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class ApiGatewayService {
  getHello(): string {
    return 'Hello World!';
  }

  async createOrder(payload: CreateOrderDto) {
    const baseUrl = process.env.ORDER_SERVICE_URL ?? 'http://order-service:3000';
    const response = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const text = await response.text();
      return {
        status: 'error',
        message: 'Order service failed',
        detail: text,
      };
    }

    return response.json();
  }
}
