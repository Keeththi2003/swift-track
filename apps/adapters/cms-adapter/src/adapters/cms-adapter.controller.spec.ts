import { Test, TestingModule } from '@nestjs/testing';
import { Adapters/cmsAdapterController } from './adapters/cms-adapter.controller';
import { Adapters/cmsAdapterService } from './adapters/cms-adapter.service';

describe('Adapters/cmsAdapterController', () => {
  let adapters/cmsAdapterController: Adapters/cmsAdapterController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [Adapters/cmsAdapterController],
      providers: [Adapters/cmsAdapterService],
    }).compile();

    adapters/cmsAdapterController = app.get<Adapters/cmsAdapterController>(Adapters/cmsAdapterController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(adapters/cmsAdapterController.getHello()).toBe('Hello World!');
    });
  });
});
