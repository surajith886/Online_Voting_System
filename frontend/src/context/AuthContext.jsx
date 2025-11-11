import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function fetchMe() {
      try {
        const res = await api.get('/api/auth/me', { withCredentials: true });
        if (isMounted) {
          setUser(res.data.user);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    fetchMe();
    return () => {
      isMounted = false;
    };
  }, []);

  async function login(email, password) {
    const res = await api.post('/api/auth/login', { email, password }, { withCredentials: true });
    setUser(res.data.user);
    return res.data.user;
  }

  async function signup(name, email, password) {
    const res = await api.post('/api/auth/signup', { name, email, password }, { withCredentials: true });
    setUser(res.data.user);
    return res.data.user;
  }

  async function logout() {
    await api.post('/api/auth/logout', {}, { withCredentials: true });
    setUser(null);
  }

  const value = useMemo(
    () => ({ user, loading, login, signup, logout }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}


