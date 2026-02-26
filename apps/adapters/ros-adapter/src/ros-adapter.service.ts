import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class RosAdapterService {
  private readonly logger = new Logger(RosAdapterService.name);

  getHello(): string {
    return 'Hello World!';
  }

  async optimizeRouteWithRos(payload: any) {
    try {
      this.logger.log(`ROS Adapter: Calling ROS Mock to optimize route for ${payload.orderId}`);

      // Call ROS Mock (simulates REST endpoint)
      const rosMockUrl = process.env.ROS_MOCK_URL || 'http://ros-mock:3000';
      const response = await fetch(`${rosMockUrl}/routes/optimize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`ROS Mock returned status ${response.status}`);
      }

      const result = await response.json();
      this.logger.log(`ROS Adapter: Received optimized route from ROS Mock: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`ROS Adapter error: ${error.message}`);
      throw error;
    }
  }
}
