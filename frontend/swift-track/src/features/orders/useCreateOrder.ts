import { useState } from "react";
import { createOrder } from "./order.service";

export const useCreateOrder = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submitOrder = async (data: any) => {
    setLoading(true);
    setError("");

    try {
      const result = await createOrder(data);
      return result;
    } catch (err: any) {
      setError("Failed to create order");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { submitOrder, loading, error };
};