import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import { AuthContext } from './authContextValue';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const { user: userData } = await api.getMe();
      setUser(userData);
    } catch {
      setUser(null);
      api.setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const loginDemo = async (payload) => {
    const { token, user: userData } = await api.demoLogin(payload);
    api.setToken(token);
    setUser(userData);
    return userData;
  };

  const loginGitHub = () => {
    window.location.href = api.getGitHubAuthUrl();
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      api.setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginDemo, loginGitHub, logout, refetch: fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
}
