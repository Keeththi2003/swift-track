import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Stats {
  totalOrders: number;
  pending: number;
  confirmed: number;
  processing: number;
  dispatched: number;
  inTransit: number;
  delivered: number;
  failed: number;
  cancelled: number;
}

export const useDashboard = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/orders/my-orders");
        const orders = Array.isArray(res.data) ? res.data : [];

        const computed: Stats = {
          totalOrders: orders.length,
          pending: orders.filter((o: any) => o.status === "PENDING").length,
          confirmed: orders.filter((o: any) => o.status === "CONFIRMED").length,
          processing: orders.filter((o: any) => o.status === "PROCESSING").length,
          dispatched: orders.filter((o: any) => o.status === "DISPATCHED").length,
          inTransit: orders.filter((o: any) => o.status === "IN_TRANSIT").length,
          delivered: orders.filter((o: any) => o.status === "DELIVERED").length,
          failed: orders.filter((o: any) => o.status === "FAILED").length,
          cancelled: orders.filter((o: any) => o.status === "CANCELLED").length,
        };

        setStats(computed);
        setRecentOrders(orders.slice(0, 5));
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
