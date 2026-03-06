import { Test, TestingModule } from '@nestjs/testing';
import { RosAdapterController } from './ros-adapter.controller';
import { RosAdapterService } from './ros-adapter.service';

describe('RosAdapterController', () => {
  let controller: RosAdapterController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [RosAdapterController],
      providers: [
        RosAdapterService,
        { provide: 'KAFKA_SERVICE', useValue: { connect: jest.fn(), emit: jest.fn() } },
      ],
    }).compile();

    controller = app.get<RosAdapterController>(RosAdapterController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return health', () => {
    expect(controller.health()).toEqual({ status: 'ok', service: 'ros-adapter', protocol: 'REST/JSON' });
  });
});
