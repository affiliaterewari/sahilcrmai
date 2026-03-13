import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";

type Role = "user" | "super_admin";

export type BusinessType =
  | "real_estate"
  | "car_dealership"
  | "travel_agency"
  | "hospital_clinic"
  | "institute"
  | "restaurant"
  | "service_business"
  | "ecommerce"
  | "gym"
  | "other";

interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatar?: string;
  businessType?: BusinessType;
  businessName?: string;
  bookingUsername?: string;
  phone?: string;
  subscription?: {
    plan: string;
    status: "trial" | "active" | "past_due" | "cancelled" | "expired";
    limits: {
      aiReplies: number;
      whatsappMessages: number;
      agents: number;
      storage: number;
      automations: number;
    };
    usage: {
      aiReplies: number;
      whatsappMessages: number;
      agents: number;
      storage: number;
      automations: number;
    };
  };
}

interface AuthContextType {
  user: User | null;
  /** true while any auth action (login/signup/etc.) is in-flight */
  isLoading: boolean;
  /** true while the initial auth/session check is in progress */
  authLoading: boolean;
  login: (email: string, password: string) => Promise<User | null>;
  adminLogin: (email: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<User | null>;
  logout: () => void;
  updateProfile: (data: { name?: string; email?: string; avatar?: string; businessName?: string }) => Promise<boolean>;
  refreshProfile: () => Promise<void>;
  isAdmin: boolean;
}

export interface SignupData {
  name: string;
  phone: string;
  email: string;
  password: string;
  businessName: string;
  businessType: BusinessType;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_ADMIN: User = {
  id: "admin-1",
  email: "admin@realai.com",
  name: "Admin",
  role: "super_admin",
};

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      setAuthLoading(true);
      try {
        const token = localStorage.getItem("token");
        const headers: HeadersInit = {};
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        const res = await fetch(`${API_URL}/api/users/profile`, {
          headers,
          credentials: "include",
        });
        if (!res.ok) return;
        const data = await res.json();
        const restoredUser: User = {
          id: String(data.id),
          email: data.email,
          name: data.name,
          role: "user",
          businessType: data.business_type,
          businessName: data.business_name,
          avatar: data.avatar,
          bookingUsername: data.booking_username,
        };
        setUser(restoredUser);
      } catch {
        // ignore restore failures
      } finally {
        setAuthLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        setIsLoading(false);
        return null;
      }

      const data = await res.json();
      const { id, name, email: respEmail, business_name, business_type, avatar, booking_username, token } = data;

      if (token) {
        localStorage.setItem("token", token);
      }
      if (business_type) {
        localStorage.setItem("business_type", business_type);
      }

      const nextUser: User = {
        id: String(id),
        email: respEmail,
        name,
        role: "user",
        businessType: business_type,
        businessName: business_name,
        avatar,
        bookingUsername: booking_username,
      };

      setUser(nextUser);
      setIsLoading(false);
      // Fetch full profile for avatar, booking_username (may not be in login response)
      if (token) {
        fetch(`${API_URL}/api/users/profile`, {
          headers: { Authorization: `Bearer ${token}` },
          credentials: "include",
        })
          .then((r) => r.ok ? r.json() : null)
          .then((data) => {
            if (data) setUser((prev) => prev ? { ...prev, avatar: data.avatar ?? prev.avatar, bookingUsername: data.booking_username ?? prev.bookingUsername } : prev);
          })
          .catch(() => {});
      }
      return nextUser;
    } catch {
      setIsLoading(false);
      return null;
    }
  }, []);

  const adminLogin = useCallback(async (_email: string, _password: string) => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setUser(MOCK_ADMIN);
    setIsLoading(false);
  }, []);

  const signup = useCallback(async (data: SignupData) => {
    setIsLoading(true);
    try {
      const payload = {
        name: data.name,
        email: data.email,
        password: data.password,
        confirm_password: data.password,
        business_name: data.businessName,
        business_type: data.businessType,
      };

      const res = await fetch(`${API_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        setIsLoading(false);
        return null;
      }

      const body = await res.json();
      const { id, name, email, business_name, business_type, token } = body;

      if (token) {
        localStorage.setItem("token", token);
      }
      if (business_type) {
        localStorage.setItem("business_type", business_type);
      }

      const nextUser: User = {
        id: String(id),
        email,
        name,
        role: "user",
        businessType: business_type,
        businessName: business_name,
      };

      setUser(nextUser);
      setIsLoading(false);
      return nextUser;
    } catch {
      setIsLoading(false);
      return null;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("business_type");
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/users/profile`, {
        headers: { Authorization: `Bearer ${token}` },
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setUser((prev) => prev ? {
          ...prev,
          name: data.name ?? prev.name,
          email: data.email ?? prev.email,
          businessName: data.business_name ?? prev.businessName,
          avatar: data.avatar ?? prev.avatar,
          bookingUsername: data.booking_username ?? prev.bookingUsername,
        } : prev);
      }
    } catch {
      // ignore
    }
  }, []);

  const updateProfile = useCallback(async (data: { name?: string; email?: string; avatar?: string; businessName?: string }) => {
    const token = localStorage.getItem("token");
    if (!token) return false;
    try {
      const res = await fetch(`${API_URL}/api/users/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        credentials: "include",
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          company_name: data.businessName,
          avatar: data.avatar,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || "Failed to update profile");
      }
      setUser((prev) => prev ? { ...prev, ...data, businessName: data.businessName ?? prev.businessName } : prev);
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        authLoading,
        login,
        adminLogin,
        signup,
        logout,
        updateProfile,
        refreshProfile,
        isAdmin: user?.role === "super_admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
