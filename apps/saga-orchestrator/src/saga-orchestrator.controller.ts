import { Controller, Get } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { SagaOrchestratorService } from './saga-orchestrator.service';

@Controller()
export class SagaOrchestratorController {
  constructor(private readonly sagaService: SagaOrchestratorService) {}

  // Step 0: Listen for new orders from Order Service
  @EventPattern('order.created')
  handleOrderCreated(@Payload() message: any) {
    const event = message.value || message;
    this.sagaService.startSaga(event);
  }

  // Step 1 response: CMS adapter validated client
  @EventPattern('saga.client-validated')
  handleClientValidated(@Payload() message: any) {
    this.sagaService.handleClientValidated(message);
  }

  // Step 2 response: ROS adapter optimised route
  @EventPattern('saga.route-optimised')
  handleRouteOptimised(@Payload() message: any) {
    this.sagaService.handleRouteOptimised(message);
  }

  // Step 3 response: WMS adapter processed warehouse
  @EventPattern('saga.warehouse-processed')
  handleWarehouseProcessed(@Payload() message: any) {
    this.sagaService.handleWarehouseProcessed(message);
  }

  // REST: Get active sagas for debugging
  @Get('sagas')
  getActiveSagas() {
    return this.sagaService.getActiveSagas();
  }

  @Get('health')
  health() {
    return { status: 'ok', service: 'saga-orchestrator' };
  }
}
