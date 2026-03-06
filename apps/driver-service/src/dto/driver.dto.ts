export class RegisterDriverDto {
  userId: string;
  fullName: string;
  phone: string;
  vehicleNumber: string;
  vehicleType?: string;
  licenseNumber?: string;
}

export class UpdateDriverStatusDto {
  status: string; // AVAILABLE | BUSY | OFFLINE
}

export class UpdateDriverLocationDto {
  location: string;
  lat?: number;
  lng?: number;
}

export class AssignDriverDto {
  orderId: string;
  driverId: string;
  customerId?: string;
  pickupAddress?: string;
  deliveryAddress?: string;
  contactName?: string;
  contactPhone?: string;
  notes?: string;
}

export class UpdateAssignmentStatusDto {
  status: string; // ACCEPTED | PICKED_UP | IN_PROGRESS | COMPLETED | FAILED
}
