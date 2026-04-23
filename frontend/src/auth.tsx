import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, tokenStore, User } from './api';

type AuthState = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({} as any);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const t = await tokenStore.get();
      if (t) {
        try { setUser(await api.me()); } catch { await tokenStore.clear(); }
      }
      setLoading(false);
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const r = await api.login(email, password);
    await tokenStore.set(r.access_token);
    setUser(r.user);
  };
  const register = async (email: string, password: string, name: string) => {
    const r = await api.register(email, password, name);
    await tokenStore.set(r.access_token);
    setUser(r.user);
  };
  const logout = async () => { await tokenStore.clear(); setUser(null); };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
