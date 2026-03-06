import { Navigate } from "react-router-dom";
import { type ReactElement } from "react";
import { useDriverAuth } from "@/features/auth/useDriverAuth";

export default function ProtectedRoute({
  children,
}: {
  children: ReactElement;
}) {
  const { token, loading } = useDriverAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" />;
  }

  return children;
}