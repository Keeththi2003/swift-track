import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import { SagaOrchestratorService } from './saga-orchestrator.service';

@Controller()
export class SagaOrchestratorController {
  private readonly logger = new Logger(SagaOrchestratorController.name);

  constructor(private readonly sagaOrchestratorService: SagaOrchestratorService) {}

  @Get()
  getHello(): string {
    return this.sagaOrchestratorService.getHello();
  }

  @Post('saga/process')
  async processSaga(@Body() payload: any) {
    this.logger.log(`[SAGA] Manual trigger received for order ${payload.orderId}`);
    return this.sagaOrchestratorService.processSagaManual(payload);
  }

  @Get('saga/status/:orderId')
  async getSagaStatus(@Body() payload: any) {
    return this.sagaOrchestratorService.getSagaStatus(payload.orderId);
  }
}
