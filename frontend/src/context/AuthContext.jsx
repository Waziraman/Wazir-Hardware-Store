import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);
const TOKEN_KEY = "wazir_access_token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [setupError, setSetupError] = useState("");

  useEffect(() => {
    let active = true;
    const token = window.localStorage.getItem(TOKEN_KEY);
    Promise.all([
      api.get("/auth/setup-status"),
      token ? api.get("/auth/me") : Promise.resolve({ data: null }),
    ]).then(([setup, profile]) => {
      if (!active) return;
      setSetupRequired(setup.data.setup_required);
      setUser(profile.data);
      setSetupError("");
    }).catch((error) => {
      if (!active) return;
      if (token) window.localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setSetupError(error?.response ? "" : "Could not connect to the store server. Check that the API is running.");
    }).finally(() => { if (active) setLoading(false); });
    const expired = () => setUser(null);
    window.addEventListener("wazir:session-expired", expired);
    return () => {
      active = false;
      window.removeEventListener("wazir:session-expired", expired);
    };
  }, []);

  const login = useCallback(async (username, password) => {
    const { data } = await api.post("/auth/login", { username, password });
    window.localStorage.setItem(TOKEN_KEY, data.access_token);
    const profile = await api.get("/auth/me");
    setUser(profile.data);
    setSetupRequired(false);
  }, []);

  const setup = useCallback(async (username, password) => {
    await api.post("/auth/setup", { username, password });
    await login(username, password);
  }, [login]);

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);
  const value = useMemo(() => ({ user, loading, setupRequired, setupError, login, setup, logout }), [user, loading, setupRequired, setupError, login, setup, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
