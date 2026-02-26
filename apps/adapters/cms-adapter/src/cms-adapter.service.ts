import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class CmsAdapterService {
  private readonly logger = new Logger(CmsAdapterService.name);

  getHello(): string {
    return 'Hello World!';
  }

  async confirmOrderWithCms(payload: any) {
    try {
      this.logger.log(`CMS Adapter: Calling CMS Mock to confirm order ${payload.orderId}`);

      // Call CMS Mock (simulates SOAP-like endpoint)
      const cmsMockUrl = process.env.CMS_MOCK_URL || 'http://cms-mock:3000';
      const response = await fetch(`${cmsMockUrl}/orders/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`CMS Mock returned status ${response.status}`);
      }

      const result = await response.json();
      this.logger.log(`CMS Adapter: Received response from CMS Mock: ${JSON.stringify(result)}`);
      return result;
    } catch (error) {
      this.logger.error(`CMS Adapter error: ${error.message}`);
      throw error;
    }
  }
}
