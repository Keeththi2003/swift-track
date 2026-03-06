import { Test, TestingModule } from '@nestjs/testing';
import { WmsMockController } from './wms-mock.controller';
import { WmsMockService } from './wms-mock.service';

describe('WmsMockController', () => {
  let controller: WmsMockController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [WmsMockController],
      providers: [WmsMockService],
    }).compile();

    controller = app.get<WmsMockController>(WmsMockController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return health', () => {
    const health = controller.health();
    expect(health.status).toBe('ok');
    expect(health.service).toBe('wms-mock');
    expect(health.protocol).toBe('TCP/IP');
  });
});
