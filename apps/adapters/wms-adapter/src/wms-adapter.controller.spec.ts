import { Test, TestingModule } from '@nestjs/testing';
import { Adapters/wmsAdapterController } from './adapters/wms-adapter.controller';
import { Adapters/wmsAdapterService } from './adapters/wms-adapter.service';

describe('Adapters/wmsAdapterController', () => {
  let adapters/wmsAdapterController: Adapters/wmsAdapterController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [Adapters/wmsAdapterController],
      providers: [Adapters/wmsAdapterService],
    }).compile();

    adapters/wmsAdapterController = app.get<Adapters/wmsAdapterController>(Adapters/wmsAdapterController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(adapters/wmsAdapterController.getHello()).toBe('Hello World!');
    });
  });
});
