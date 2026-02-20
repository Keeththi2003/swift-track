import { Test, TestingModule } from '@nestjs/testing';
import { Mocks/cmsMockController } from './mocks/cms-mock.controller';
import { Mocks/cmsMockService } from './mocks/cms-mock.service';

describe('Mocks/cmsMockController', () => {
  let mocks/cmsMockController: Mocks/cmsMockController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [Mocks/cmsMockController],
      providers: [Mocks/cmsMockService],
    }).compile();

    mocks/cmsMockController = app.get<Mocks/cmsMockController>(Mocks/cmsMockController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(mocks/cmsMockController.getHello()).toBe('Hello World!');
    });
  });
});
