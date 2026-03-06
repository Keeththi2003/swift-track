import { createContext, useState, useEffect, type ReactNode } from "react";
import { api } from "@/lib/api";

interface Driver {
  id: string;
  fullName: string;
  role: string;
}

interface DriverAuthContextType {
  driver: Driver | null;
  token: string | null;
  loading: boolean;
  login: (token: string, driver: Driver) => void;
  logout: () => void;
}

export const DriverAuthContext =
  createContext<DriverAuthContextType | null>(null);

export const DriverAuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [driver, setDriver] = useState<Driver | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("driver_token")
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const rehydrate = async () => {
      const stored = localStorage.getItem("driver_token");
      if (!stored) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get("/auth/profile");
        if (res.data.role === "DRIVER") {
          setToken(stored);
          setDriver(res.data);
        } else {
          localStorage.removeItem("driver_token");
          setToken(null);
        }
      } catch {
        localStorage.removeItem("driver_token");
        setToken(null);
      } finally {
        setLoading(false);
      }
    };
    rehydrate();
  }, []);

  const login = (token: string, driver: Driver) => {
    localStorage.setItem("driver_token", token);
    setToken(token);
    setDriver(driver);
  };

  const logout = () => {
    localStorage.removeItem("driver_token");
    setToken(null);
    setDriver(null);
  };

  return (
    <DriverAuthContext.Provider
      value={{ driver, token, loading, login, logout }}
    >
      {children}
    </DriverAuthContext.Provider>
  );
};