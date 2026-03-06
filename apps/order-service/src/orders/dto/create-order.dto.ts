export class CreateOrderDto {
  customerId: string;
  pickupAddress: string;
  deliveryAddress: string;
  contactName: string;
  contactPhone: string;
  currency?: string;
  items: {
    productId: string;
    quantity: number;
    price: number;
  }[];
}
