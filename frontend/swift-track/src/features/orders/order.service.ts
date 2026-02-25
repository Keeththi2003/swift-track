import { api } from "@/lib/api";

export const fetchOrders = async () => {
  const response = await api.get("/orders");
  return response.data;
};