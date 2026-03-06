import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useCreateOrder } from "../useCreateOrder";
import { useAuth } from "@/features/auth/useAuth";
import { PlusCircle, Trash2, Package } from "lucide-react";

interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  weight: number;
}

export default function CreateOrderPage() {
  const navigate = useNavigate();
  const { submitOrder, loading, error } = useCreateOrder();
  const { user } = useAuth();

  const [form, setForm] = useState({
    pickupAddress: "",
    deliveryAddress: "",
    contactName: "",
    contactPhone: "",
    notes: "",
    scheduledPickup: "",
  });

  const [items, setItems] = useState<OrderItem[]>([
    { productId: "", productName: "", quantity: 1, price: 0, weight: 0 },
  ]);

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleItemChange = (index: number, key: keyof OrderItem, value: string) => {
    const updated = [...items];
    if (key === "quantity" || key === "price" || key === "weight") {
      updated[index] = { ...updated[index], [key]: Number(value) || 0 };
    } else {
      updated[index] = { ...updated[index], [key]: value };
    }
    setItems(updated);
  };

  const addItem = () => {
    setItems([...items, { productId: "", productName: "", quantity: 1, price: 0, weight: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) setItems(items.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        customerId: user?.id,
        ...form,
        items: items.map((item) => ({
          ...item,
          productId: item.productId || `PROD-${Date.now()}`,
        })),
      };
      const created = await submitOrder(payload);
      navigate(`/orders/${created.id}`);
    } catch {
      // error handled in hook
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Create New Order</h1>
        <p className="text-slate-400 text-sm mt-1">
          Fill in the delivery details and add your items
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Delivery Details */}
        <Card className="bg-slate-900/60 border-slate-800/60">
          <CardContent className="p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Delivery Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-slate-300 text-xs">Pickup Address</Label>
                <Input
                  required
                  value={form.pickupAddress}
                  onChange={(e) => handleChange("pickupAddress", e.target.value)}
                  placeholder="123 Warehouse St, City"
                  className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-300 text-xs">Delivery Address</Label>
                <Input
                  required
                  value={form.deliveryAddress}
                  onChange={(e) => handleChange("deliveryAddress", e.target.value)}
                  placeholder="456 Customer Ave, City"
                  className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-300 text-xs">Contact Name</Label>
                <Input
                  required
                  value={form.contactName}
                  onChange={(e) => handleChange("contactName", e.target.value)}
                  placeholder="John Doe"
                  className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-300 text-xs">Contact Phone</Label>
                <Input
                  required
                  value={form.contactPhone}
                  onChange={(e) => handleChange("contactPhone", e.target.value)}
                  placeholder="+94 77 123 4567"
                  className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-300 text-xs">Scheduled Pickup (optional)</Label>
                <Input
                  type="datetime-local"
                  value={form.scheduledPickup}
                  onChange={(e) => handleChange("scheduledPickup", e.target.value)}
                  className="bg-slate-900/50 border-slate-700 text-white"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-slate-300 text-xs">Notes (optional)</Label>
                <Input
                  value={form.notes}
                  onChange={(e) => handleChange("notes", e.target.value)}
                  placeholder="Handle with care, ring doorbell twice..."
                  className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Items */}
        <Card className="bg-slate-900/60 border-slate-800/60">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
                Items
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={addItem}
                className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 gap-1.5"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Add Item
              </Button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-12 gap-3 items-end p-3 rounded-lg bg-slate-800/30 border border-slate-800/40"
                >
                  <div className="col-span-3 space-y-1">
                    <Label className="text-slate-400 text-[10px]">Product Name</Label>
                    <Input
                      required
                      value={item.productName}
                      onChange={(e) => handleItemChange(index, "productName", e.target.value)}
                      placeholder="Widget A"
                      className="bg-slate-900/50 border-slate-700 text-white text-xs placeholder:text-slate-600 h-8"
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <Label className="text-slate-400 text-[10px]">Product ID</Label>
                    <Input
                      value={item.productId}
                      onChange={(e) => handleItemChange(index, "productId", e.target.value)}
                      placeholder="SKU-001"
                      className="bg-slate-900/50 border-slate-700 text-white text-xs placeholder:text-slate-600 h-8"
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <Label className="text-slate-400 text-[10px]">Qty</Label>
                    <Input
                      type="number"
                      required
                      min={1}
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                      className="bg-slate-900/50 border-slate-700 text-white text-xs h-8"
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <Label className="text-slate-400 text-[10px]">Price</Label>
                    <Input
                      type="number"
                      required
                      min={0}
                      step="0.01"
                      value={item.price}
                      onChange={(e) => handleItemChange(index, "price", e.target.value)}
                      className="bg-slate-900/50 border-slate-700 text-white text-xs h-8"
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <Label className="text-slate-400 text-[10px]">Weight (kg)</Label>
                    <Input
                      type="number"
                      min={0}
                      step="0.1"
                      value={item.weight}
                      onChange={(e) => handleItemChange(index, "weight", e.target.value)}
                      className="bg-slate-900/50 border-slate-700 text-white text-xs h-8"
                    />
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(index)}
                      disabled={items.length === 1}
                      className="h-8 w-8 p-0 text-slate-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/40">
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Package className="w-4 h-4" />
                {items.length} item{items.length !== 1 ? "s" : ""}
              </div>
              <span className="text-sm font-semibold text-white">
                Total: USD {totalAmount.toFixed(2)}
              </span>
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate("/orders")}
            className="text-slate-400 hover:text-slate-300"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create Order"}
          </Button>
        </div>
      </form>
    </div>
  );
}