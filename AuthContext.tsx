import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, getToken, setToken } from '../lib/api';
import type { User } from '../lib/types';

interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    branch?: string;
    year?: string;
    college?: string;
    bio?: string;
  }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUserDirect: (user: User) => void;
  notify: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((message: string, tone: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await api<{ user: User }>('/api/auth/me');
      setUser(data.user);
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const data = await api<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    setUser(data.user);
    notify(`Welcome back, ${data.user.name.split(' ')[0]}!`);
    return data.user;
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    branch?: string;
    year?: string;
    college?: string;
    bio?: string;
  }) => {
    const data = await api<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setToken(data.token);
    setUser(data.user);
    notify('Your UniBridge profile is ready!');
    return data.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    notify('Signed out of UniBridge.', 'info');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        setUserDirect: setUser,
        notify,
      }}
    >
      {children}
      {/* Toast stack */}
      <div className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto animate-fade-in rounded-xl px-4 py-3 text-sm font-medium shadow-lg border flex items-center gap-2.5 ${
              t.tone === 'error'
                ? 'bg-rose-950 text-rose-50 border-rose-800'
                : t.tone === 'info'
                ? 'bg-slate-900 text-slate-50 border-slate-700'
                : 'bg-indigo-950 text-white border-indigo-700'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                t.tone === 'error'
                  ? 'bg-rose-400'
                  : t.tone === 'info'
                  ? 'bg-sky-400'
                  : 'bg-emerald-400'
              }`}
            />
            {t.message}
          </div>
        ))}
      </div>
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
