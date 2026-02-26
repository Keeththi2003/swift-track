import { api } from "@/lib/api";

export const fetchDriverDashboard = async () => {
  const response = await api.get("/driver/dashboard");
  return response.data;
};

export const fetchDeliveryDetails = async (id: string) => {
  const response = await api.get(`/driver/deliveries/${id}`);
  return response.data;
};

export const markDelivered = async (id: string, proofUrl: string) => {
  await api.post(`/driver/deliveries/${id}/complete`, {
    proofUrl,
  });
};

export const markFailed = async (id: string, reason: string) => {
  await api.post(`/driver/deliveries/${id}/fail`, {
    reason,
  });
};

export const fetchDeliveries = async () => {
  const response = await api.get("/driver/deliveries");
  return response.data;
};