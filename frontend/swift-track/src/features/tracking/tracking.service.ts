import { api } from "@/lib/api";

export const fetchShipmentByOrder = async (orderId: string) => {
  const response = await api.get(`/tracking/shipments/order/${orderId}`);
  return response.data;
};

export const fetchAllShipments = async () => {
  const response = await api.get("/tracking/shipments");
  return response.data;
};