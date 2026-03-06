import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class RosAdapterService {
  private readonly logger = new Logger(RosAdapterService.name);
  private readonly ROS_URL = process.env.ROS_MOCK_URL || 'http://ros-mock:4002';

  async optimiseRoute(data: { orderId: string; pickup: any; delivery: any }) {
    this.logger.log(`Optimising route for order ${data.orderId}`);

    const response = await fetch(`${this.ROS_URL}/api/routes/optimise`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    return response.json();
  }

  async getRoutes() {
    this.logger.log('Getting routes from ROS');
    const response = await fetch(`${this.ROS_URL}/api/routes`);
    return response.json();
  }
}
