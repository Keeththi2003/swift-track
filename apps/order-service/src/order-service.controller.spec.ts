import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './orders/order.controller';
import { OrderService } from './orders/order.service';

describe('OrderController', () => {
  let orderController: OrderController;

  const mockOrderService = {
    createOrder: jest.fn().mockResolvedValue({ id: '1', status: 'PENDING' }),
    getOrderById: jest.fn().mockResolvedValue({ id: '1', status: 'PENDING' }),
    getAllOrders: jest.fn().mockResolvedValue([]),
    getOrdersByCustomer: jest.fn().mockResolvedValue([]),
    updateStatus: jest.fn().mockResolvedValue({ id: '1', status: 'CONFIRMED' }),
    cancelOrder: jest.fn().mockResolvedValue({ id: '1', status: 'CANCELLED' }),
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

  it('should create an order', async () => {
    const dto = { customerId: '1', pickupAddress: 'A', deliveryAddress: 'B', contactName: 'John', contactPhone: '123', items: [] };
    const result = await orderController.create(dto as any);
    expect(result.id).toBe('1');
    expect(mockOrderService.createOrder).toHaveBeenCalledWith(dto);
  });

  it('should get order by id', async () => {
    const result = await orderController.getById('1');
    expect(result.id).toBe('1');
  });

  it('should get all orders', async () => {
    const result = await orderController.getAll();
    expect(Array.isArray(result)).toBe(true);
  });
});
