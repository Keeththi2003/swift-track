import { Test, TestingModule } from '@nestjs/testing';
import { WmsAdapterController } from './wms-adapter.controller';
import { WmsAdapterService } from './wms-adapter.service' ;

describe('WmsAdapterController', () => {
  let wmsAdapterController: WmsAdapterController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [WmsAdapterController],
      providers: [WmsAdapterService],
    }).compile();

    wmsAdapterController = app.get<WmsAdapterController>(WmsAdapterController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(wmsAdapterController.getHello()).toBe('Hello World!');
    });
  });
});
