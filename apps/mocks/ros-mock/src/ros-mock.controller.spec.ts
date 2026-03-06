import { Test, TestingModule } from '@nestjs/testing';
import { RosMockController } from './ros-mock.controller';
import { RosMockService } from './ros-mock.service';

describe('RosMockController', () => {
  let controller: RosMockController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [RosMockController],
      providers: [RosMockService],
    }).compile();

    controller = app.get<RosMockController>(RosMockController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return optimised route', () => {
    const route = controller.optimiseRoute({ orderId: 'ORD-001', pickup: { address: 'A' }, delivery: { address: 'B' } });
    expect(route.routeId).toBe('RT-MOCK-001');
  });

  it('should return health', () => {
    expect(controller.health()).toEqual({
      status: 'ok',
      service: 'ros-mock',
      protocol: 'REST/JSON',
    });
  });
});
