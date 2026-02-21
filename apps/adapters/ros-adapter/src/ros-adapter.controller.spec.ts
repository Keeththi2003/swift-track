import { Test, TestingModule } from '@nestjs/testing';
import { RosAdapterController } from './ros-adapter.controller';
import { RosAdapterService } from './ros-adapter.service' ;

describe('RosAdapterController', () => {
  let rosAdapterController: RosAdapterController;
  
  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [RosAdapterController],
      providers: [RosAdapterService],
    }).compile();

    rosAdapterController = app.get<RosAdapterController>(RosAdapterController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(rosAdapterController.getHello()).toBe('Hello World!');
    });
  });
});
