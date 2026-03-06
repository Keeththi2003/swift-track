export class CreateOrderDto {
  customerId: string;
  pickupAddress: string;
  deliveryAddress: string;
  contactName: string;
  contactPhone: string;
  currency?: string;
  notes?: string;
  weight?: number;
  scheduledPickup?: string;
  items: OrderItemDto[];
}

export class OrderItemDto {
  productId: string;
  productName?: string;
  quantity: number;
  price: number;
  weight?: number;
}

export class UpdateOrderStatusDto {
  status: string;
}
