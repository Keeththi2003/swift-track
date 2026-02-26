import { api } from "@/lib/api";

export const fetchDriverDashboard = async () => {
  const response = await api.get("/driver/dashboard");
  return response.data;
};