import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Stats {
  totalOrders: number;
  inTransit: number;
  delivered: number;
  failed: number;
}

export const useDashboard = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await api.get("/dashboard/stats");
        const ordersRes = await api.get("/orders?limit=5");

        setStats(statsRes.data);
        setRecentOrders(ordersRes.data);
      } catch (error) {
        console.error("Dashboard fetch error", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { stats, recentOrders, loading };
};