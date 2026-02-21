import { Test, TestingModule } from '@nestjs/testing';
import { CmsMockController } from './cms-mock.controller';
import { CmsMockService } from './cms-mock.service';

describe('CmsMockController', () => {
  let cmsMockController: CmsMockController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [CmsMockController],
      providers: [CmsMockService],
    }).compile();

    cmsMockController = app.get<CmsMockController>(CmsMockController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(cmsMockController.getHello()).toBe('Hello World!');
    });
  });
});
