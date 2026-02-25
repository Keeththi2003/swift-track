import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCreateOrder } from "../useCreateOrder";

export default function CreateOrderPage() {
  const navigate = useNavigate();
  const { submitOrder, loading, error } = useCreateOrder();

  const [form, setForm] = useState({
    customerReference: "",
    pickupAddress: "",
    deliveryAddress: "",
    contactName: "",
    contactPhone: "",
    weight: "",
    notes: "",
  });

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const created = await submitOrder(form);
      navigate(`/orders/${created.id}`);
    } catch {
      // error handled in hook
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Create New Order</h1>

      <Card className="bg-slate-900">
        <CardContent className="p-8 space-y-6">
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <Input
              placeholder="Customer Reference"
              required
              value={form.customerReference}
              onChange={(e) =>
                handleChange("customerReference", e.target.value)
              }
            />

            <Input
              placeholder="Pickup Address"
              required
              value={form.pickupAddress}
              onChange={(e) =>
                handleChange("pickupAddress", e.target.value)
              }
            />

            <Input
              placeholder="Delivery Address"
              required
              value={form.deliveryAddress}
              onChange={(e) =>
                handleChange("deliveryAddress", e.target.value)
              }
            />

            <Input
              placeholder="Contact Name"
              required
              value={form.contactName}
              onChange={(e) =>
                handleChange("contactName", e.target.value)
              }
            />

            <Input
              placeholder="Contact Phone"
              required
              value={form.contactPhone}
              onChange={(e) =>
                handleChange("contactPhone", e.target.value)
              }
            />

            <Input
              placeholder="Package Weight (kg)"
              type="number"
              value={form.weight}
              onChange={(e) =>
                handleChange("weight", e.target.value)
              }
            />

            <div className="md:col-span-2">
              <Input
                placeholder="Delivery Notes"
                value={form.notes}
                onChange={(e) =>
                  handleChange("notes", e.target.value)
                }
              />
            </div>

            {error && (
              <p className="text-red-500 text-sm md:col-span-2">
                {error}
              </p>
            )}

            <div className="md:col-span-2 flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/orders")}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                {loading ? "Submitting..." : "Submit Order"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}