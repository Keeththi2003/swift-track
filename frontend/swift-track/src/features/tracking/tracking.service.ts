import { api } from "@/lib/api";

export const fetchShipment = async (orderId: string) => {
  const response = await api.get(`/tracking/${orderId}`);
  return response.data;
};