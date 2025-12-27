import { createContext, useContext, useEffect, useState } from "react";
import { UserRole } from "../constants/roles";
import { storage } from "../services/storage";

const AUTH_KEY = "AUTH_STATE";

interface AuthState {
  email: string;
  role: UserRole;
  token: string;
  tenant_id: string;
}

interface AuthContextType {
  user: AuthState | null;
  loading: boolean;
  login: (email: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAuth();
  }, []);

  const loadAuth = async () => {
    try {
      const saved = await storage.get<AuthState>(AUTH_KEY);

      if (
        saved &&
        typeof saved.email === "string" &&
        (saved.role === "OPERATOR" || saved.role === "SUPERVISOR") &&
        typeof saved.token === "string"
      ) {
        setUser(saved);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Failed to load auth state:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, role: UserRole) => {
    const authData: AuthState = {
      email,
      role,
      token: `mock-jwt-${Date.now()}`,
      tenant_id: "tenant_001",
    };

    await storage.set(AUTH_KEY, authData);
    setUser(authData);
  };

  const logout = async () => {
    await storage.remove(AUTH_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
