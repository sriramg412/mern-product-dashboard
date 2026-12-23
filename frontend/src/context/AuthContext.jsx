import { useCallback, useEffect, useState } from "react";
import apiClient from "../api/client";
import { AuthContext } from "./contexts";

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem("mern_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem("mern_token"));
  const [verifying, setVerifying] = useState(() => Boolean(localStorage.getItem("mern_token")));

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem("mern_token", nextToken);
    localStorage.setItem("mern_user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
    setVerifying(false);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("mern_token");
    localStorage.removeItem("mern_user");
    setToken(null);
    setUser(null);
    setVerifying(false);
  }, []);

  useEffect(() => {
    const handleExpired = () => logout();
    window.addEventListener("mern-auth-expired", handleExpired);
    return () => window.removeEventListener("mern-auth-expired", handleExpired);
  }, [logout]);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    apiClient
      .get("/auth/me")
      .then((res) => {
        if (!cancelled && res.data?.user) {
          setUser(res.data.user);
          localStorage.setItem("mern_user", JSON.stringify(res.data.user));
        }
      })
      .catch(() => {
        if (!cancelled) {
          logout();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setVerifying(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const login = async (email, password) => {
    const res = await apiClient.post("/auth/login", { email, password });
    persistSession(res.data.token, res.data.user);
    return res.data;
  };

  const register = async (name, email, password) => {
    const res = await apiClient.post("/auth/register", { name, email, password });
    persistSession(res.data.token, res.data.user);
    return res.data;
  };

  const resetPassword = async (email, newPassword) => {
    const res = await apiClient.post("/auth/reset-password", { email, newPassword });
    return res.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        verifying: Boolean(token) && verifying,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
