export class CreateShipmentDto {
  orderId: string;
  pickupAddress: string;
  deliveryAddress: string;
  estimatedDelivery?: string;
  metadata?: any;
}

export class UpdateLocationDto {
  location: string;
  lat?: number;
  lng?: number;
}

export class UpdateStageDto {
  stage: string;
  location?: string;
  lat?: number;
  lng?: number;
  notes?: string;
  driverId?: string;
}

export class AssignDriverDto {
  driverId: string;
}

export class CompleteDeliveryDto {
  proofUrl?: string;
  notes?: string;
  location?: string;
  lat?: number;
  lng?: number;
}

export class FailDeliveryDto {
  failureReason: string;
  location?: string;
  lat?: number;
  lng?: number;
}
