import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { TrackingService } from './tracking-service.service';
import {
  CreateShipmentDto,
  UpdateLocationDto,
  UpdateStageDto,
  AssignDriverDto,
  CompleteDeliveryDto,
  FailDeliveryDto,
} from './dto/tracking.dto';

@Controller('tracking')
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Post('shipments')
  createShipment(@Body() dto: CreateShipmentDto) {
    return this.trackingService.createShipment(dto);
  }

  @Get('shipments')
  getAllShipments(@Query('stage') stage?: string) {
    return this.trackingService.getAllShipments(stage);
  }

  @Get('shipments/active')
  getActiveShipments() {
    return this.trackingService.getActiveShipments();
  }

  @Get('shipments/driver/:driverId')
  getShipmentsByDriver(@Param('driverId') driverId: string) {
    return this.trackingService.getShipmentsByDriver(driverId);
  }

  @Get('shipments/order/:orderId')
  getByOrderId(@Param('orderId') orderId: string) {
    return this.trackingService.getShipmentByOrderId(orderId);
  }

  @Get('shipments/:id')
  getById(@Param('id') id: string) {
    return this.trackingService.getShipmentById(id);
  }

  @Patch('shipments/:id/assign-driver')
  assignDriver(@Param('id') id: string, @Body() dto: AssignDriverDto) {
    return this.trackingService.assignDriver(id, dto);
  }

  @Patch('shipments/:id/stage')
  updateStage(@Param('id') id: string, @Body() dto: UpdateStageDto) {
    return this.trackingService.updateStage(id, dto);
  }

  @Patch('shipments/:id/location')
  updateLocation(@Param('id') id: string, @Body() dto: UpdateLocationDto) {
    return this.trackingService.updateLocation(id, dto);
  }

  @Patch('shipments/:id/complete')
  completeDelivery(@Param('id') id: string, @Body() dto: CompleteDeliveryDto) {
    return this.trackingService.completeDelivery(id, dto);
  }

  @Patch('shipments/:id/fail')
  failDelivery(@Param('id') id: string, @Body() dto: FailDeliveryDto) {
    return this.trackingService.failDelivery(id, dto);
  }
}
