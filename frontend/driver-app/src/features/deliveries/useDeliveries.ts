import { useEffect, useState } from "react";
import { fetchDriverDashboard } from "./delivery.service";

export const useDriverDashboard = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await fetchDriverDashboard();
        setData(result);
      } catch (error) {
        console.error("Dashboard error", error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return { data, loading };
};