import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  Headers,
  UseGuards,
  Req,
} from '@nestjs/common';
import { GatewayService } from './api-gateway.service';
import { JwtAuthGuard } from './auth.guard';

@Controller()
export class GatewayController {
  constructor(private gatewayService: GatewayService) {}

  // ─── PUBLIC AUTH ROUTES ───

  @Post('auth/register')
  register(@Body() body: any) {
    return this.gatewayService.postToAuth('/auth/register', body);
  }

  @Post('auth/login')
  login(@Body() body: any) {
    return this.gatewayService.postToAuth('/auth/login', body);
  }

  // ─── PROTECTED AUTH ROUTES ───

  @UseGuards(JwtAuthGuard)
  @Get('auth/profile')
  getProfile(@Req() req: any) {
    return this.gatewayService.getFromAuth(`/auth/users/${req.user.sub}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('auth/users')
  getAllUsers() {
    return this.gatewayService.getFromAuth('/auth/users');
  }

  @UseGuards(JwtAuthGuard)
  @Get('auth/users/role/:role')
  getUsersByRole(@Param('role') role: string) {
    return this.gatewayService.getFromAuth(`/auth/users/role/${role}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('auth/users/:id')
  getUserById(@Param('id') id: string) {
    return this.gatewayService.getFromAuth(`/auth/users/${id}`);
  }

  // ─── ORDER ROUTES ───

  @UseGuards(JwtAuthGuard)
  @Post('orders')
  createOrder(
    @Body() body: any,
    @Headers() headers: any,
  ) {
    return this.gatewayService.postToOrder(
      '/orders',
      body,
      headers,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('orders')
  getAllOrders(@Query('status') status?: string) {
    const query = status ? `?status=${status}` : '';
    return this.gatewayService.getFromOrder(`/orders${query}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('orders/customer/:customerId')
  getOrdersByCustomer(@Param('customerId') customerId: string) {
    return this.gatewayService.getFromOrder(`/orders/customer/${customerId}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('orders/my-orders')
  getMyOrders(@Req() req: any) {
    return this.gatewayService.getFromOrder(`/orders/customer/${req.user.sub}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('orders/:id')
  getOrder(@Param('id') id: string) {
    return this.gatewayService.getFromOrder(`/orders/${id}`);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('orders/:id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.gatewayService.patchOrder(`/orders/${id}/status`, body);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('orders/:id/cancel')
  cancelOrder(
    @Param('id') id: string,
    @Req() req: any,
  ) {
    return this.gatewayService.patchOrder(`/orders/${id}/cancel`, {
      customerId: req.user.sub,
    });
  }

  // ─── TRACKING ROUTES ───

  @UseGuards(JwtAuthGuard)
  @Get('tracking/shipments')
  getAllShipments(@Query('stage') stage?: string) {
    const query = stage ? `?stage=${stage}` : '';
    return this.gatewayService.getFromTracking(`/tracking/shipments${query}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('tracking/shipments/active')
  getActiveShipments() {
    return this.gatewayService.getFromTracking('/tracking/shipments/active');
  }

  @UseGuards(JwtAuthGuard)
  @Get('tracking/shipments/driver/:driverId')
  getShipmentsByDriver(@Param('driverId') driverId: string) {
    return this.gatewayService.getFromTracking(
      `/tracking/shipments/driver/${driverId}`,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('tracking/shipments/my-deliveries')
  async getMyDeliveries(@Req() req: any) {
    const driver = await this.gatewayService.getFromDriver(
      `/drivers/user/${req.user.sub}`,
    );
    return this.gatewayService.getFromTracking(
      `/tracking/shipments/driver/${driver.id}`,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('tracking/shipments/order/:orderId')
  async getShipmentByOrderId(@Param('orderId') orderId: string) {
    const shipment = await this.gatewayService.getFromTracking(
      `/tracking/shipments/order/${orderId}`,
    );

    // Enrich with driver details if a driver is assigned
    if (shipment && shipment.driverId) {
      try {
        const driver = await this.gatewayService.getFromDriver(
          `/drivers/${shipment.driverId}`,
        );
        shipment.driver = {
          id: driver.id,
          name: driver.name,
          vehicleNumber: driver.vehicleNumber,
          phone: driver.phone,
        };
      } catch {
        // Driver lookup failed — continue without driver info
      }
    }

    return shipment;
  }

  @UseGuards(JwtAuthGuard)
  @Get('tracking/shipments/:id')
  getShipment(@Param('id') id: string) {
    return this.gatewayService.getFromTracking(`/tracking/shipments/${id}`);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('tracking/shipments/:id/assign-driver')
  assignDriver(@Param('id') id: string, @Body() body: any) {
    return this.gatewayService.patchTracking(
      `/tracking/shipments/${id}/assign-driver`,
      body,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch('tracking/shipments/:id/stage')
  updateShipmentStage(@Param('id') id: string, @Body() body: any) {
    return this.gatewayService.patchTracking(
      `/tracking/shipments/${id}/stage`,
      body,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch('tracking/shipments/:id/location')
  updateShipmentLocation(@Param('id') id: string, @Body() body: any) {
    return this.gatewayService.patchTracking(
      `/tracking/shipments/${id}/location`,
      body,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch('tracking/shipments/:id/complete')
  completeDelivery(@Param('id') id: string, @Body() body: any) {
    return this.gatewayService.patchTracking(
      `/tracking/shipments/${id}/complete`,
      body,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch('tracking/shipments/:id/fail')
  failDelivery(@Param('id') id: string, @Body() body: any) {
    return this.gatewayService.patchTracking(
      `/tracking/shipments/${id}/fail`,
      body,
    );
  }

  // ─── DRIVER ROUTES ───

  @UseGuards(JwtAuthGuard)
  @Post('drivers/register')
  registerDriver(@Body() body: any) {
    return this.gatewayService.postToDriver('/drivers/register', body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('drivers')
  getAllDrivers(@Query('status') status?: string) {
    const query = status ? `?status=${status}` : '';
    return this.gatewayService.getFromDriver(`/drivers${query}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('drivers/available')
  getAvailableDrivers() {
    return this.gatewayService.getFromDriver('/drivers/available');
  }

  @UseGuards(JwtAuthGuard)
  @Get('drivers/me')
  getMyDriverProfile(@Req() req: any) {
    return this.gatewayService.getFromDriver(`/drivers/user/${req.user.sub}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('drivers/user/:userId')
  getDriverByUserId(@Param('userId') userId: string) {
    return this.gatewayService.getFromDriver(`/drivers/user/${userId}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('drivers/:id')
  getDriverById(@Param('id') id: string) {
    return this.gatewayService.getFromDriver(`/drivers/${id}`);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('drivers/:id/status')
  updateDriverStatus(@Param('id') id: string, @Body() body: any) {
    return this.gatewayService.patchDriver(`/drivers/${id}/status`, body);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('drivers/:id/location')
  updateDriverLocation(@Param('id') id: string, @Body() body: any) {
    return this.gatewayService.patchDriver(`/drivers/${id}/location`, body);
  }

  @UseGuards(JwtAuthGuard)
  @Post('drivers/assignments')
  assignDriverToOrder(@Body() body: any) {
    return this.gatewayService.postToDriver('/drivers/assignments', body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('drivers/:id/assignments')
  getDriverAssignments(
    @Param('id') id: string,
    @Query('status') status?: string,
  ) {
    const query = status ? `?status=${status}` : '';
    return this.gatewayService.getFromDriver(
      `/drivers/${id}/assignments${query}`,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('drivers/:id/assignments/active')
  getActiveAssignments(@Param('id') id: string) {
    return this.gatewayService.getFromDriver(
      `/drivers/${id}/assignments/active`,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('drivers/assignments/:assignmentId')
  getAssignment(@Param('assignmentId') assignmentId: string) {
    return this.gatewayService.getFromDriver(
      `/drivers/assignments/${assignmentId}`,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch('drivers/assignments/:assignmentId/status')
  updateAssignmentStatus(
    @Param('assignmentId') assignmentId: string,
    @Body() body: any,
  ) {
    return this.gatewayService.patchDriver(
      `/drivers/assignments/${assignmentId}/status`,
      body,
    );
  }

  // ─── NOTIFICATION ROUTES ───

  @UseGuards(JwtAuthGuard)
  @Get('notifications')
  getAllNotifications(
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit);
    if (offset) params.append('offset', offset);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.gatewayService.getFromNotification(`/notifications${query}`);
  }

  @UseGuards(JwtAuthGuard)
  @Get('notifications/my-notifications')
  getMyNotifications(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (limit) params.append('limit', limit);
    if (offset) params.append('offset', offset);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.gatewayService.getFromNotification(
      `/notifications/user/${req.user.sub}${query}`,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('notifications/my-unread-count')
  getMyUnreadCount(@Req() req: any) {
    return this.gatewayService.getFromNotification(
      `/notifications/user/${req.user.sub}/unread-count`,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('notifications/user/:userId')
  getNotificationsByUser(
    @Param('userId') userId: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (limit) params.append('limit', limit);
    if (offset) params.append('offset', offset);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.gatewayService.getFromNotification(
      `/notifications/user/${userId}${query}`,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('notifications/user/:userId/unread-count')
  getUserUnreadCount(@Param('userId') userId: string) {
    return this.gatewayService.getFromNotification(
      `/notifications/user/${userId}/unread-count`,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('notifications/:id')
  getNotification(@Param('id') id: string) {
    return this.gatewayService.getFromNotification(`/notifications/${id}`);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('notifications/mark-read')
  markNotificationsRead(@Body() body: any) {
    return this.gatewayService.patchNotification(
      '/notifications/mark-read',
      body,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch('notifications/mark-all-read')
  markAllNotificationsRead(@Req() req: any) {
    return this.gatewayService.patchNotification(
      `/notifications/user/${req.user.sub}/mark-all-read`,
      {},
    );
  }
}