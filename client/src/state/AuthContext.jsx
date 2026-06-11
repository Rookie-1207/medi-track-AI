import { useState } from "react";
import api from "../api/client";
import { AuthContext } from "./authContextValue.js";

const storedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("meditrack_user"));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("meditrack_token"));
  const [user, setUser] = useState(storedUser);

  const saveSession = (payload) => {
    localStorage.setItem("meditrack_token", payload.token);
    localStorage.setItem("meditrack_user", JSON.stringify(payload.user));
    setToken(payload.token);
    setUser(payload.user);
  };

  const register = async (values) => {
    const { data } = await api.post("/auth/register", values);
    saveSession(data);
  };

  const login = async (values) => {
    const { data } = await api.post("/auth/login", values);
    saveSession(data);
  };

  const logout = () => {
    localStorage.removeItem("meditrack_token");
    localStorage.removeItem("meditrack_user");
    setToken(null);
    setUser(null);
  };

  const value = { token, user, register, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
