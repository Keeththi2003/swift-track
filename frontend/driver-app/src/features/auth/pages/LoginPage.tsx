import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDriverAuth } from "../useDriverAuth";
import { api } from "@/lib/api";
import { Truck } from "lucide-react";

export default function DriverLoginPage() {
  const navigate = useNavigate();
  const { login } = useDriverAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", form);

      if (response.data.user.role !== "DRIVER") {
        setError("Access denied. Not a driver account.");
        setLoading(false);
        return;
      }

      login(response.data.token, response.data.user);
      navigate("/dashboard");
    } catch {
      setError("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900">
      
      {/* Background Glow */}
      <div className="absolute w-96 h-96 bg-indigo-600/20 blur-3xl rounded-full top-20 left-20" />
      <div className="absolute w-96 h-96 bg-emerald-600/10 blur-3xl rounded-full bottom-20 right-20" />

      <div className="relative w-full max-w-md p-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl">
        
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-4 bg-indigo-600 rounded-2xl shadow-lg">
            <Truck className="text-white" size={28} />
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mt-4">
            Driver Portal
          </h1>
          <p className="text-slate-400 text-sm">
            SwiftTrack Logistics
          </p>
        </div>

        {error && (
          <div className="mb-4 text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="email"
            required
            placeholder="Email"
            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none transition"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <input
            type="password"
            required
            placeholder="Password"
            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none transition"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 transition font-semibold shadow-lg disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="text-xs text-slate-500 text-center mt-6">
          Authorized drivers only
        </p>
      </div>
    </div>
  );
}