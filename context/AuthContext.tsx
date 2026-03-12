"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import api from "@/lib/axios";
import { useRouter, usePathname } from "next/navigation";

interface User {
  _id: string;
  name: string;
  email: string;
  role: "parent" | "mentor";
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (data: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/auth/me");
        console.log("sdkfjsdhfjsdhf", response);
        setUser(response.data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    if (!loading) {
      if (!user && pathname.startsWith("/dashboard")) {
        router.push("/");
      } else if (user) {
        if (pathname === "/") {
          router.push(`/dashboard/${user.role}`);
        } else if (
          pathname.startsWith("/dashboard") &&
          !pathname.includes(user.role)
        ) {
          router.push(`/dashboard/${user.role}`); // Redirect if parent tries to access mentor routes, etc.
        }
      }
    }
  }, [user, loading, pathname, router]);

  const login = (userData: User) => {
    setUser(userData);
    router.push(`/dashboard/${userData.role}`);
  };

  const logout = async () => {
    try {
      // Assuming there's a logout endpoint, though backend README doesn't explicitly mention it.
      // If it's pure HTTP-only cookie, we need an endpoint to clear it. For now, simple client side clear
      // Actually backend needs to clear the cookie. Assuming there might be a /auth/logout or we just drop state.
      setUser(null);
      router.push("/");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
