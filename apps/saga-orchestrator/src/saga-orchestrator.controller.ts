import { Controller, Get } from '@nestjs/common';
import { SagaOrchestratorService } from './saga-orchestrator.service';

@Controller()
export class SagaOrchestratorController {
  constructor(private readonly sagaOrchestratorService: SagaOrchestratorService) {}

  @Get()
  getHello(): string {
    return this.sagaOrchestratorService.getHello();
  }
}
