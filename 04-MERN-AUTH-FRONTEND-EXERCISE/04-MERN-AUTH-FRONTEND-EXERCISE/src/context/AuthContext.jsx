import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { loginApi, logoutApi, meApi, registerApi } from "../api/authApi";
import { setUnauthorizedHandler } from "../api/axiosClient";

const AuthContext = createContext(null);

// status: "loading" | "authenticated" | "guest"
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [notice, setNotice] = useState("");

  // Session restore: the cookie is httpOnly, so just ask the server who we are.
  useEffect(() => {
    let active = true;
    meApi({ silent401: true })
      .then((body) => {
        if (!active) return;
        setUser(body.data);
        setStatus("authenticated");
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setStatus("guest"); // 401 (or network error) = guest, no message
      });
    return () => {
      active = false;
    };
  }, []);

  // Any later 401: clear state. ProtectedRoute then redirects to /login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setStatus("guest");
      setNotice("Session expired. Please log in again.");
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const register = useCallback((form) => registerApi(form), []);

  const login = useCallback(async (credentials) => {
    const body = await loginApi(credentials);
    setUser(body.data?.user ?? body.data);
    setStatus("authenticated");
    setNotice("");
    return body;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // Even if the call fails (e.g. 401), still clear local state.
    } finally {
      setUser(null);
      setStatus("guest");
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const body = await meApi();
    setUser(body.data);
    return body;
  }, []);

  const clearNotice = useCallback(() => setNotice(""), []);

  const value = useMemo(
    () => ({ user, status, notice, clearNotice, register, login, logout, refreshUser }),
    [user, status, notice, clearNotice, register, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
