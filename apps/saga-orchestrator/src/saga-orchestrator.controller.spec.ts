import { Test, TestingModule } from '@nestjs/testing';
import { SagaOrchestratorController } from './saga-orchestrator.controller';
import { SagaOrchestratorService } from './saga-orchestrator.service';

describe('SagaOrchestratorController', () => {
  let sagaOrchestratorController: SagaOrchestratorController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [SagaOrchestratorController],
      providers: [SagaOrchestratorService],
    }).compile();

    sagaOrchestratorController = app.get<SagaOrchestratorController>(SagaOrchestratorController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(sagaOrchestratorController.getHello()).toBe('Hello World!');
    });
  });
});
