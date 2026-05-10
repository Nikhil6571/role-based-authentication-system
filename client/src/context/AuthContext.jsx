import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await authAPI.me();
      setUser(data.user);

      // 🔥 Ensure role is always stored
      localStorage.setItem("role", data.user.role);

    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // 🔐 LOGIN
  const login = (newToken, userData) => {
  localStorage.setItem("token", newToken);
  localStorage.setItem("role", userData.role); // 🔥 THIS LINE

  setToken(newToken);
  setUser(userData);
  };

  // 🔐 LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role"); // 🔥 FIX

    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("role", updatedUser.role); // 🔥 keep in sync
  };

  return (
    <AuthCtx.Provider
      value={{
        user,
        token,
        loading,
        isAuth: !!token,
        isAdmin: user?.role === 'admin', // 🔥 safe
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be inside <AuthProvider>');
  return ctx;
};