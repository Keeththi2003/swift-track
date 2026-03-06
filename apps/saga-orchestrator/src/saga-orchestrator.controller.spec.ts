import { Test, TestingModule } from '@nestjs/testing';
import { SagaOrchestratorController } from './saga-orchestrator.controller';
import { SagaOrchestratorService } from './saga-orchestrator.service';

describe('SagaOrchestratorController', () => {
  let controller: SagaOrchestratorController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [SagaOrchestratorController],
      providers: [
        SagaOrchestratorService,
        { provide: 'KAFKA_SERVICE', useValue: { connect: jest.fn(), emit: jest.fn() } },
      ],
    }).compile();

    controller = app.get<SagaOrchestratorController>(SagaOrchestratorController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return health', () => {
    expect(controller.health()).toEqual({ status: 'ok', service: 'saga-orchestrator' });
  });

  it('should return empty active sagas', () => {
    expect(controller.getActiveSagas()).toEqual([]);
  });
});
