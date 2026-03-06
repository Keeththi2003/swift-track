import { Test, TestingModule } from '@nestjs/testing';
import { TrackingController } from './tracking-service.controller';
import { TrackingService } from './tracking-service.service';

describe('TrackingController', () => {
  let controller: TrackingController;

  const mockTrackingService = {
    createShipment: jest.fn().mockResolvedValue({ id: '1', currentStage: 'CREATED' }),
    getShipmentById: jest.fn().mockResolvedValue({ id: '1', events: [] }),
    getShipmentByOrderId: jest.fn().mockResolvedValue({ id: '1', events: [] }),
    getShipmentsByDriver: jest.fn().mockResolvedValue([]),
    getActiveShipments: jest.fn().mockResolvedValue([]),
    getAllShipments: jest.fn().mockResolvedValue([]),
    assignDriver: jest.fn().mockResolvedValue({ id: '1', driverId: 'd1' }),
    updateStage: jest.fn().mockResolvedValue({ id: '1' }),
    updateLocation: jest.fn().mockResolvedValue({ id: '1' }),
    completeDelivery: jest.fn().mockResolvedValue({ id: '1', currentStage: 'DELIVERED' }),
    failDelivery: jest.fn().mockResolvedValue({ id: '1', currentStage: 'FAILED' }),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [TrackingController],
      providers: [{ provide: TrackingService, useValue: mockTrackingService }],
    }).compile();

    controller = app.get<TrackingController>(TrackingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a shipment', async () => {
    const dto = { orderId: 'o1', pickupAddress: 'A', deliveryAddress: 'B' };
    const result = await controller.createShipment(dto);
    expect(result.currentStage).toBe('CREATED');
  });

  it('should get active shipments', async () => {
    const result = await controller.getActiveShipments();
    expect(Array.isArray(result)).toBe(true);
  });
});
