import { api } from "@/lib/api";

// Fetch all shipments assigned to the logged-in driver
export const fetchMyDeliveries = async () => {
  const response = await api.get("/tracking/shipments/my-deliveries");
  return response.data;
};

// Fetch driver profile
export const fetchDriverProfile = async () => {
  const response = await api.get("/drivers/me");
  return response.data;
};

// Fetch a single shipment by its ID
export const fetchShipmentById = async (id: string) => {
  const response = await api.get(`/tracking/shipments/${id}`);
  return response.data;
};

// Update shipment stage (e.g., PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY)
export const updateShipmentStage = async (id: string, stage: string) => {
  const response = await api.patch(`/tracking/shipments/${id}/stage`, { stage });
  return response.data;
};

// Mark delivery as complete
export const completeDelivery = async (id: string, proofUrl: string) => {
  const response = await api.patch(`/tracking/shipments/${id}/complete`, { proofUrl });
  return response.data;
};

// Mark delivery as failed
export const failDelivery = async (id: string, reason: string) => {
  const response = await api.patch(`/tracking/shipments/${id}/fail`, { reason });
  return response.data;
};

// Update driver location
export const updateDriverLocation = async (
  driverId: string,
  lat: number,
  lng: number,
) => {
  const response = await api.patch(`/drivers/${driverId}/location`, { lat, lng });
  return response.data;
};

// Update driver availability status
export const updateDriverStatus = async (driverId: string, status: string) => {
  const response = await api.patch(`/drivers/${driverId}/status`, { status });
  return response.data;
};