import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { DriverService } from './driver-service.service';
import {
  RegisterDriverDto,
  UpdateDriverStatusDto,
  UpdateDriverLocationDto,
  AssignDriverDto,
  UpdateAssignmentStatusDto,
} from './dto/driver.dto';

@Controller('drivers')
export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  // ─── DRIVER PROFILE ───

  @Post('register')
  register(@Body() dto: RegisterDriverDto) {
    return this.driverService.registerDriver(dto);
  }

  @Get()
  getAll(@Query('status') status?: string) {
    return this.driverService.getAllDrivers(status);
  }

  @Get('available')
  getAvailable() {
    return this.driverService.getAvailableDrivers();
  }

  @Get('user/:userId')
  getByUserId(@Param('userId') userId: string) {
    return this.driverService.getDriverByUserId(userId);
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.driverService.getDriverById(id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateDriverStatusDto) {
    return this.driverService.updateDriverStatus(id, dto);
  }

  @Patch(':id/location')
  updateLocation(
    @Param('id') id: string,
    @Body() dto: UpdateDriverLocationDto,
  ) {
    return this.driverService.updateDriverLocation(id, dto);
  }

  // ─── ASSIGNMENTS ───

  @Post('assignments')
  assign(@Body() dto: AssignDriverDto) {
    return this.driverService.assignDriver(dto);
  }

  @Get(':id/assignments')
  getAssignments(
    @Param('id') id: string,
    @Query('status') status?: string,
  ) {
    return this.driverService.getDriverAssignments(id, status);
  }

  @Get(':id/assignments/active')
  getActiveAssignments(@Param('id') id: string) {
    return this.driverService.getActiveAssignments(id);
  }

  @Get('assignments/:assignmentId')
  getAssignment(@Param('assignmentId') assignmentId: string) {
    return this.driverService.getAssignmentById(assignmentId);
  }

  @Patch('assignments/:assignmentId/status')
  updateAssignmentStatus(
    @Param('assignmentId') assignmentId: string,
    @Body() dto: UpdateAssignmentStatusDto,
  ) {
    return this.driverService.updateAssignmentStatus(assignmentId, dto);
  }
}
