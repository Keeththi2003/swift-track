import { Test, TestingModule } from '@nestjs/testing';
import { CmsMockController } from './cms-mock.controller';
import { CmsMockService } from './cms-mock.service';

describe('CmsMockController', () => {
  let controller: CmsMockController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [CmsMockController],
      providers: [CmsMockService],
    }).compile();

    controller = app.get<CmsMockController>(CmsMockController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return seeded clients', () => {
    const clients = controller.getClients();
    expect(clients.length).toBeGreaterThan(0);
  });

  it('should return health', () => {
    expect(controller.health()).toEqual({
      status: 'ok',
      service: 'cms-mock',
      protocol: 'SOAP/XML',
    });
  });
});
