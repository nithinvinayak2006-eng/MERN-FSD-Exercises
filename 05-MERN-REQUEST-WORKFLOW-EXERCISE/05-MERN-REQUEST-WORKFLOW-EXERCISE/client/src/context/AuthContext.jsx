import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { loginApi, logoutApi, meApi, registerApi } from "../api/authApi";
import { setUnauthorizedHandler } from "../api/axiosClient";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while the session is being restored
  const [sessionMessage, setSessionMessage] = useState("");

  // Restore the session from the cookie on first load.
  const reloadProfile = useCallback(async () => {
    try {
      const res = await meApi();
      setUser(res.data.data);
      return res.data.data;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    reloadProfile().finally(() => setLoading(false));
  }, [reloadProfile]);

  // Any 401 on a protected call: clear the user; guards then redirect to /login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setSessionMessage("Session expired, please login again");
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = async (payload) => {
    const res = await loginApi(payload);
    setSessionMessage("");
    setUser(res.data.data);
    return res.data;
  };

  const register = (payload) => registerApi(payload).then((res) => res.data);

  const logout = async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
      setSessionMessage("");
    }
  };

  const value = { user, loading, sessionMessage, setSessionMessage, login, register, logout, reloadProfile };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
