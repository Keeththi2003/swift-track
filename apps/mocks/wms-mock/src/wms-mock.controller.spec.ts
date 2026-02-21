import { Test, TestingModule } from '@nestjs/testing';
import { WmsMockController } from './wms-mock.controller';
import { WmsMockService } from './wms-mock.service' ;


describe('WmsMockController', () => {
  let wmsMockController: WmsMockController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [WmsMockController],
      providers: [WmsMockService],
    }).compile();

    wmsMockController = app.get<WmsMockController>(WmsMockController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(wmsMockController.getHello()).toBe('Hello World!');
    });
  });
});
