import { Test, TestingModule } from '@nestjs/testing';
import { CmsAdapterController } from './cms-adapter.controller';
import { CmsAdapterService } from './cms-adapter.service';

describe('CmsAdapterController', () => {
  let controller: CmsAdapterController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [CmsAdapterController],
      providers: [
        CmsAdapterService,
        { provide: 'KAFKA_SERVICE', useValue: { connect: jest.fn(), emit: jest.fn() } },
      ],
    }).compile();

    controller = app.get<CmsAdapterController>(CmsAdapterController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return health', () => {
    expect(controller.health()).toEqual({ status: 'ok', service: 'cms-adapter', protocol: 'SOAP/XML' });
  });
});
