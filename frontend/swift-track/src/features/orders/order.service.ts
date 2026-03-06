import { api } from "@/lib/api";

export const fetchMyOrders = async () => {
  const response = await api.get("/orders/my-orders");
  return response.data;
};

export const fetchOrderById = async (id: string) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

export const createOrder = async (data: any) => {
  const response = await api.post("/orders", data);
  return response.data;
};

export const cancelOrder = async (id: string) => {
  const response = await api.patch(`/orders/${id}/cancel`);
  return response.data;
};