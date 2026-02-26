import { createContext, useState, type ReactNode } from "react";

interface Driver {
  id: string;
  fullName: string;
  role: string;
}

interface DriverAuthContextType {
  driver: Driver | null;
  token: string | null;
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
  const [token, setToken] = useState<string | null>(null);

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
      value={{ driver, token, login, logout }}
    >
      {children}
    </DriverAuthContext.Provider>
  );
};