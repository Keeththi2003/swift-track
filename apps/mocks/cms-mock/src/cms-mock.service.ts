import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class CmsMockService {
  private readonly logger = new Logger(CmsMockService.name);

  getHello(): string {
    return 'Hello World!';
  }

  confirmOrder(payload: any) {
    this.logger.log(`[CMS MOCK] Simulating SOAP call to legacy CMS for order ${payload.orderId}`);
    
    // Simulate a successful confirmation (in real scenario, would be a SOAP call)
    const mockResponse = {
      status: 'confirmed',
      orderId: payload.orderId,
      clientId: payload.clientId,
      confirmationCode: `CMS-${Date.now()}`,
      message: 'Order confirmed in legacy CMS system',
    };

    this.logger.log(`[CMS MOCK] Returning: ${JSON.stringify(mockResponse)}`);
    return mockResponse;
  }
}
