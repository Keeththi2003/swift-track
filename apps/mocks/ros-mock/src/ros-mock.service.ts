import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class RosMockService {
  private readonly logger = new Logger(RosMockService.name);

  optimiseRoute(body: any) {
    this.logger.log('POST optimise route');
    return {
      routeId: 'RT-MOCK-001',
      orderId: body.orderId || 'ORD-001',
      pickup: body.pickup || { address: '12 Warehouse Lane, Colombo 15', lat: 6.9497, lng: 79.8625 },
      delivery: body.delivery || { address: '45 Flower Road, Colombo 07', lat: 6.9117, lng: 79.8573 },
      optimisedRoute: {
        distance: 8.5,
        duration: 25,
        steps: [
          { instruction: 'Head south on Warehouse Lane', distance: 0.5 },
          { instruction: 'Turn right onto Baseline Road', distance: 3.2 },
          { instruction: 'Continue onto Bauddhaloka Mawatha', distance: 2.8 },
          { instruction: 'Turn left onto Flower Road', distance: 2.0 },
        ],
      },
      optimisedAt: new Date().toISOString(),
    };
  }

  getRoutes() {
    return [
      {
        routeId: 'RT-MOCK-001',
        orderId: 'ORD-001',
        pickup: { address: '12 Warehouse Lane, Colombo 15' },
        delivery: { address: '45 Flower Road, Colombo 07' },
        distance: 8.5,
        duration: 25,
      },
    ];
  }
}
