import { useEffect, useState } from "react";
import {
  fetchMyNotifications,
  fetchUnreadCount,
  markAsRead,
  markAllAsRead,
} from "./notification.service";

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("ALL");

  const load = async () => {
    try {
      const [data, countRes] = await Promise.all([
        fetchMyNotifications(),
        fetchUnreadCount(),
      ]);
      const list = Array.isArray(data) ? data : [];
      setNotifications(list);
      setFiltered(list);
      setUnreadCount(countRes?.count ?? 0);
    } catch (err) {
      console.error("Notification fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filterByType = (type: string) => {
    setActiveFilter(type);
    if (type === "ALL") {
      setFiltered(notifications);
    } else {
      setFiltered(notifications.filter((n) => n.type === type));
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsRead([id]);
      const update = (list: any[]) =>
        list.map((n) => (n.id === id ? { ...n, status: "READ" } : n));
      setNotifications(update);
      setFiltered(update);
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.error("Mark as read error", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      const update = (list: any[]) =>
        list.map((n) => ({ ...n, status: "READ" }));
      setNotifications(update);
      setFiltered(update);
      setUnreadCount(0);
    } catch (err) {
      console.error("Mark all as read error", err);
    }
  };

  return {
    notifications,
    filtered,
    unreadCount,
    loading,
    activeFilter,
    filterByType,
    handleMarkAsRead,
    handleMarkAllAsRead,
  };
};