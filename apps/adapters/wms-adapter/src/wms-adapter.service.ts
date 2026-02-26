import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class WmsAdapterService {
  private readonly logger = new Logger(WmsAdapterService.name);

  getHello(): string {
    return 'Hello World!';
  }

  async confirmPackageWithWms(payload: any) {
    try {
      this.logger.log(`WMS Adapter: Calling WMS Mock to confirm package for ${payload.orderId}`);

      // Call WMS Mock (simulates TCP/proprietary protocol via REST)
      const wmsMockUrl = process.env.WMS_MOCK_URL || 'http://wms-mock:3000';
      const response = await fetch(`${wmsMockUrl}/packages/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`WMS Mock returned status ${response.status}`);
      }

      const result = await response.json();
      this.logger.log(`WMS Adapter: Received confirmation from WMS Mock: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`WMS Adapter error: ${error.message}`);
      throw error;
    }
  }
}
