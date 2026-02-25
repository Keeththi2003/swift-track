import { api } from "@/lib/api";

export const fetchOrders = async () => {
  const response = await api.get("/orders");
  return response.data;
};

export const createOrder = async (data: any) => {
  const response = await api.post("/orders", data);
  return response.data;
};