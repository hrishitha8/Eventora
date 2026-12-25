import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/endpoints';

const AuthContext = createContext(null);

const TOKEN_KEY = 'eventora_token';
const USER_KEY = 'eventora_user';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((newToken, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_KEY);
    if (!activeToken) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await authAPI.me();
      const fetched = data?.data?.user;
      if (fetched) {
        setUser(fetched);
        localStorage.setItem(USER_KEY, JSON.stringify(fetched));
      }
      return fetched;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const onUnauthorized = () => {
      clearSession();
    };
    window.addEventListener('eventora:unauthorized', onUnauthorized);
    return () => window.removeEventListener('eventora:unauthorized', onUnauthorized);
  }, [clearSession]);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    const { token: newToken, user: loggedUser } = data.data;
    persistSession(newToken, loggedUser);
    return loggedUser;
  };

  const register = async (payload) => {
    const { data } = await authAPI.register(payload);
    const { token: newToken, user: newUser } = data.data;
    persistSession(newToken, newUser);
    return newUser;
  };

  const logout = async () => {
    try {
      if (token) await authAPI.logout();
    } catch {
      // ignore logout API failure
    } finally {
      clearSession();
    }
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'ADMIN',
        login,
        register,
        logout,
        refreshUser,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
