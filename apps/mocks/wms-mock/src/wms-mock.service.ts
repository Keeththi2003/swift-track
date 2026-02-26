import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class WmsMockService {
  private readonly logger = new Logger(WmsMockService.name);

  getHello(): string {
    return 'Hello World!';
  }

  confirmPackage(payload: any) {
    this.logger.log(`[WMS MOCK] Simulating TCP/proprietary protocol call to WMS for order ${payload.orderId}`);
    
    // Simulate a package confirmation response
    const mockResponse = {
      status: 'ready_for_pickup',
      orderId: payload.orderId,
      packageCount: payload.items.length,
      items: payload.items.map((item, idx) => ({
        sku: item.sku,
        quantity: item.quantity,
        warehouseLocation: `ZONE-${String.fromCharCode(65 + idx)}-${Math.floor(Math.random() * 100)}`,
        pickupSlot: `${new Date().getHours() + 1}:00`,
      })),
      message: 'Package ready for pickup - loaded onto vehicle',
    };

    this.logger.log(`[WMS MOCK] Returning: ${JSON.stringify(mockResponse)}`);
    return mockResponse;
  }
}
