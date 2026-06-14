import { createContext, useContext, useState, useEffect } from "react";

import { getMe } from "../api/auth";

import {
  logout as logoutApi
} from "../api/auth";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restoreUser();
  }, []);

  const restoreUser = async () => {
    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setLoading(false);
        return;
      }

      const userData = await getMe(token);

      setUser(userData);
    } catch (error) {
    console.error("RESTORE USER ERROR", error);

    console.log("TOKEN", localStorage.getItem("access_token"));

    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {

    try {

      const refreshToken =
        localStorage.getItem(
          "refresh_token"
        );

      if (refreshToken) {

        await logoutApi(
          refreshToken
        );

      }

    } catch (error) {

      console.error(error);

    } finally {

      localStorage.removeItem(
        "access_token"
      );

      localStorage.removeItem(
        "refresh_token"
      );

      setUser(null);

    }
  };

  const value = {
    user,
    setUser,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}