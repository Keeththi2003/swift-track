import { useEffect, useState } from "react";
import { fetchOrders } from "./order.service";

export const useOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchOrders();
        setOrders(data);
        setFiltered(data);
      } catch (err) {
        console.error("Orders fetch error", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const filterByStatus = (status: string) => {
    if (status === "ALL") {
      setFiltered(orders);
    } else {
      setFiltered(orders.filter((o) => o.status === status));
    }
  };

  const searchOrders = (query: string) => {
    setFiltered(
      orders.filter((o) =>
        o.id.toLowerCase().includes(query.toLowerCase())
      )
    );
  };

  return { filtered, loading, filterByStatus, searchOrders };
};