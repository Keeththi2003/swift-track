import { Test, TestingModule } from '@nestjs/testing';
import { WmsAdapterController } from './wms-adapter.controller';
import { WmsAdapterService } from './wms-adapter.service';

describe('WmsAdapterController', () => {
  let controller: WmsAdapterController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [WmsAdapterController],
      providers: [
        WmsAdapterService,
        { provide: 'KAFKA_SERVICE', useValue: { connect: jest.fn(), emit: jest.fn() } },
      ],
    }).compile();

    controller = app.get<WmsAdapterController>(WmsAdapterController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return health', () => {
    expect(controller.health()).toEqual({ status: 'ok', service: 'wms-adapter', protocol: 'TCP/IP' });
  });
});
