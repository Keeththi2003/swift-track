import { Test, TestingModule } from '@nestjs/testing';
import { Adapters/rosAdapterController } from './adapters/ros-adapter.controller';
import { Adapters/rosAdapterService } from './adapters/ros-adapter.service';

describe('Adapters/rosAdapterController', () => {
  let adapters/rosAdapterController: Adapters/rosAdapterController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [Adapters/rosAdapterController],
      providers: [Adapters/rosAdapterService],
    }).compile();

    adapters/rosAdapterController = app.get<Adapters/rosAdapterController>(Adapters/rosAdapterController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(adapters/rosAdapterController.getHello()).toBe('Hello World!');
    });
  });
});
