import { Test, TestingModule } from '@nestjs/testing';
import { CmsAdapterController } from './cms-adapter.controller';
import { CmsAdapterService } from './cms-adapter.service' ;


describe('CmsAdapterController', () => {
  let cmsAdapterController: CmsAdapterController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [CmsAdapterController],
      providers: [CmsAdapterService],
    }).compile();

    cmsAdapterController = app.get<CmsAdapterController>(CmsAdapterController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(cmsAdapterController.getHello()).toBe('Hello World!');
    });
  });
});
