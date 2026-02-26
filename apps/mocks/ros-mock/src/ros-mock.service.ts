import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class RosMockService {
  private readonly logger = new Logger(RosMockService.name);

  getHello(): string {
    return 'Hello World!';
  }

  optimizeRoute(payload: any) {
    this.logger.log(`[ROS MOCK] Simulating REST call to cloud-based ROS for order ${payload.orderId}`);
    
    // Simulate a route optimization response
    const mockRoute = {
      orderId: payload.orderId,
      optimizedSequence: payload.items.map((item, idx) => ({
        sequence: idx + 1,
        address: item.address,
        estimatedTime: `${(idx + 1) * 15} mins`,
      })),
      totalDistance: '12.5 km',
      totalTime: '45 mins',
      priority: payload.priority,
    };

    const mockResponse = {
      status: 'optimized',
      route: mockRoute,
      message: 'Route optimized successfully',
    };

    this.logger.log(`[ROS MOCK] Returning: ${JSON.stringify(mockResponse)}`);
    return mockResponse;
  }
}
