import { useEffect, useState } from "react";
import { fetchNotifications, markAsRead } from "./notification.service";

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchNotifications();
        setNotifications(data);
        setFiltered(data);
      } catch (err) {
        console.error("Notification fetch error", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const filterByType = (type: string) => {
    if (type === "ALL") {
      setFiltered(notifications);
    } else {
      setFiltered(
        notifications.filter((n) => n.type === type)
      );
    }
  };

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, status: "SENT" } : n
      )
    );
    setFiltered((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, status: "SENT" } : n
      )
    );
  };

  return {
    filtered,
    loading,
    filterByType,
    handleMarkAsRead,
  };
};