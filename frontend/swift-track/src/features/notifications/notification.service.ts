import { api } from "@/lib/api";

export const fetchMyNotifications = async () => {
  const response = await api.get("/notifications/my-notifications");
  return response.data;
};

export const fetchUnreadCount = async () => {
  const response = await api.get("/notifications/my-unread-count");
  return response.data;
};

export const markAsRead = async (ids: string[]) => {
  await api.patch("/notifications/mark-read", { notificationIds: ids });
};

export const markAllAsRead = async () => {
  await api.patch("/notifications/mark-all-read");
};