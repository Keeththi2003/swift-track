import { Test, TestingModule } from '@nestjs/testing';
import { RosMockController } from './ros-mock.controller';
import { RosMockService } from './ros-mock.service' ;


describe('RosMockController', () => {
  let rosMockController: RosMockController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [RosMockController],
      providers: [RosMockService],
    }).compile();

    rosMockController = app.get<RosMockController>(RosMockController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(rosMockController.getHello()).toBe('Hello World!');
    });
  });
});
