import { api } from "@/lib/api";

export const fetchNotifications = async () => {
  const response = await api.get("/notifications");
  return response.data;
};

export const markAsRead = async (id: string) => {
  await api.patch(`/notifications/${id}/read`);
};