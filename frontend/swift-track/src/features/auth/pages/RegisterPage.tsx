import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
  });

const [error, setError] = useState("");


const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
        await api.post("/auth/register", form);
        alert("Registration successful. Please login.");
    } catch (error) {
        const message = error instanceof Error ? error.message : "Registration failed";
        setError(message);
    }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <Card className="w-full max-w-md bg-slate-900 shadow-xl rounded-2xl">
        <CardContent className="p-8 space-y-6">
          <h2 className="text-2xl font-bold text-slate-100 text-center">
            Create Account
          </h2>

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) =>
                setForm({ ...form, fullName: e.target.value })
              }
            />

            <Input
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />

            <Input
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />

            <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
              Register
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}