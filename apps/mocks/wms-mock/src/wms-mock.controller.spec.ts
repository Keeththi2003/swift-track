import { Test, TestingModule } from '@nestjs/testing';
import { Mocks/wmsMockController } from './mocks/wms-mock.controller';
import { Mocks/wmsMockService } from './mocks/wms-mock.service';

describe('Mocks/wmsMockController', () => {
  let mocks/wmsMockController: Mocks/wmsMockController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [Mocks/wmsMockController],
      providers: [Mocks/wmsMockService],
    }).compile();

    mocks/wmsMockController = app.get<Mocks/wmsMockController>(Mocks/wmsMockController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(mocks/wmsMockController.getHello()).toBe('Hello World!');
    });
  });
});
