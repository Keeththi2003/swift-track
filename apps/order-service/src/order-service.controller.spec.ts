import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './orders/order.controller';
import { OrderService } from './orders/order.service';

describe('OrderController', () => {
  let orderController: OrderController;

  const mockOrderService = {
    createOrder: jest.fn().mockResolvedValue({ id: '1', status: 'PENDING' }),
    getOrderById: jest.fn().mockResolvedValue({ id: '1', status: 'PENDING' }),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: mockOrderService }],
    }).compile();

    orderController = app.get<OrderController>(OrderController);
  });

  it('should be defined', () => {
    expect(orderController).toBeDefined();
  });
});
