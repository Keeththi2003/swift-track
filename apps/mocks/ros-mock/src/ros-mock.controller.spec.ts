import { Test, TestingModule } from '@nestjs/testing';
import { Mocks/rosMockController } from './mocks/ros-mock.controller';
import { Mocks/rosMockService } from './mocks/ros-mock.service';

describe('Mocks/rosMockController', () => {
  let mocks/rosMockController: Mocks/rosMockController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [Mocks/rosMockController],
      providers: [Mocks/rosMockService],
    }).compile();

    mocks/rosMockController = app.get<Mocks/rosMockController>(Mocks/rosMockController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(mocks/rosMockController.getHello()).toBe('Hello World!');
    });
  });
});
